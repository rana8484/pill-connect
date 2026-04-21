import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, LessThan, Not, Repository } from 'typeorm';
import { PharmacyMedication, PharmacyMedicationStatus } from './pharmacy-medication.entity';
import { CreatePharmacyMedicationDto } from './dto/create-pharmacy-medication.dto';
import { UpdatePharmacyMedicationDto } from './dto/update-pharmacy-medication.dto';
import { Pharmacy } from '../pharmacies/pharmacy.entity';
import { NotificationService } from '../notifications/notifications.service'; 

@Injectable()
export class PharmacyMedicationsService {
  constructor(
    @InjectRepository(PharmacyMedication)
    private readonly pharmacyMedRepo: Repository<PharmacyMedication>,
    @InjectRepository(Pharmacy)
    private readonly pharmacyRepo: Repository<Pharmacy>,
    private readonly notificationService: NotificationService, 
  ) {}

  async findAll(): Promise<PharmacyMedication[]> {
    return this.pharmacyMedRepo.find({ relations: ['pharmacy'] });
  }

  async findOne(id: number): Promise<PharmacyMedication> {
    const med = await this.pharmacyMedRepo.findOne({ where: { id }, relations: ['pharmacy'] });
    if (!med) throw new NotFoundException(`PharmacyMedication with id ${id} not found`);
    return med;
  }

  async create(dto: CreatePharmacyMedicationDto): Promise<PharmacyMedication> {
    const pharmacy = await this.pharmacyRepo.findOne({ where: { id: dto.pharmacyId } });
    if (!pharmacy) throw new NotFoundException(`Pharmacy with id ${dto.pharmacyId} not found`);

    const med = this.pharmacyMedRepo.create({ ...dto, pharmacy });
    const savedMed = await this.pharmacyMedRepo.save(med);
    
    await this.checkPharmacyMedicationExpiry(savedMed);
    
    return savedMed;
  }

  async update(id: number, dto: UpdatePharmacyMedicationDto): Promise<PharmacyMedication> {
    const med = await this.findOne(id);

    if (dto.pharmacyId) {
      const pharmacy = await this.pharmacyRepo.findOne({ where: { id: dto.pharmacyId } });
      if (!pharmacy) throw new NotFoundException(`Pharmacy with id ${dto.pharmacyId} not found`);
      med.pharmacy = pharmacy;
    }

    Object.assign(med, dto);
    const updatedMed = await this.pharmacyMedRepo.save(med);
    
    if (dto.expiryDate) {
      await this.checkPharmacyMedicationExpiry(updatedMed);
    }
    
    return updatedMed;
  }

  async remove(id: number): Promise<void> {
    const med = await this.findOne(id);
    await this.pharmacyMedRepo.remove(med);
  }

  async getByPharmacyId(pharmacyId: number) {
    return this.pharmacyMedRepo.find({
      where: { 
        pharmacy: { id: pharmacyId },  
        status: In([PharmacyMedicationStatus.AVAILABLE, PharmacyMedicationStatus.EXPIRED])
      },
      relations: ['pharmacy'],
      order: { createdAt: 'DESC' },
    });
  }

  async updateStatus(id: number, status: PharmacyMedicationStatus): Promise<PharmacyMedication> {
    const med = await this.findOne(id);
    med.status = status;
    return this.pharmacyMedRepo.save(med);
  }

  async autoExpireMeds(pharmacyId: number): Promise<void> {
    const nowStr = new Date().toISOString().split('T')[0]; 

    const medsToExpire = await this.pharmacyMedRepo.find({
      where: {
        pharmacy: { id: pharmacyId },
        expiryDate: LessThan(nowStr),
        status: Not(PharmacyMedicationStatus.EXPIRED),
      },
      relations: ['pharmacy'],
    });

    if (medsToExpire.length === 0) return;

    for (const med of medsToExpire) {
      med.status = PharmacyMedicationStatus.EXPIRED;
    }

    await this.pharmacyMedRepo.save(medsToExpire);
    
    await this.checkAndHandleExpiredPharmacyMedications(pharmacyId);
  }

  async checkAndHandleExpiredPharmacyMedications(pharmacyId: number): Promise<void> {
    const now = new Date();
    const today = now.toISOString().split('T')[0];

    const expiredMedications = await this.pharmacyMedRepo
      .createQueryBuilder('med')
      .leftJoinAndSelect('med.pharmacy', 'pharmacy')
      .where('med.pharmacyId = :pharmacyId', { pharmacyId })
      .andWhere('med.expiryDate <= :today', { today })
      .andWhere('med.status != :status', { status: PharmacyMedicationStatus.EXPIRED })
      .getMany();

    for (const medication of expiredMedications) {
      const existingNotifications = await this.notificationService.getPharmacyNotifications(pharmacyId);
      const hasNotification = existingNotifications.some(
        n => n.metadata?.medicationId === medication.id && n.type === 'medication_expired'
      );
      
      if (!hasNotification) {
        await this.notificationService.createPharmacyMedicationExpiryNotification(
          medication.pharmacy,
          medication.name,
          medication.id,
        );
      }
    }
  }

  private async checkPharmacyMedicationExpiry(medication: PharmacyMedication): Promise<void> {
    const today = new Date().toISOString().split('T')[0];
    const expiryDate = new Date(medication.expiryDate).toISOString().split('T')[0];
    
    if (expiryDate <= today && medication.status !== PharmacyMedicationStatus.EXPIRED) {

      const existingNotifications = await this.notificationService.getPharmacyNotifications(medication.pharmacy.id);
      const hasNotification = existingNotifications.some(
        n => n.metadata?.medicationId === medication.id && n.type === 'medication_expired'
      );
      
      if (!hasNotification) {
        await this.notificationService.createPharmacyMedicationExpiryNotification(
          medication.pharmacy,
          medication.name,
          medication.id,
        );
      }
    }
  }
  
  async checkAllPharmaciesForExpiredMedications(): Promise<void> {
    const now = new Date();
    const today = now.toISOString().split('T')[0];

    const expiredMedications = await this.pharmacyMedRepo
      .createQueryBuilder('med')
      .leftJoinAndSelect('med.pharmacy', 'pharmacy')
      .where('med.expiryDate <= :today', { today })
      .andWhere('med.status != :status', { status: PharmacyMedicationStatus.EXPIRED })
      .getMany();

    const pharmacyMap = new Map<number, Pharmacy>();
    for (const medication of expiredMedications) {
      pharmacyMap.set(medication.pharmacy.id, medication.pharmacy);
      
      const existingNotifications = await this.notificationService.getPharmacyNotifications(medication.pharmacy.id);
      const hasNotification = existingNotifications.some(
        n => n.metadata?.medicationId === medication.id && n.type === 'medication_expired'
      );
      
      if (!hasNotification) {
        await this.notificationService.createPharmacyMedicationExpiryNotification(
          medication.pharmacy,
          medication.name,
          medication.id,
        );
      }
    }
  }
}

