import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { UserMedication, MedicationStatus } from './user-medication.entity';
import { CreateUserMedicationDto } from './dto/create-user-medication.dto';
import { UpdateUserMedicationDto } from './dto/update-user-medication.dto';
import { User } from '../users/user.entity';
import { NotificationService } from '../notifications/notifications.service';

@Injectable()
export class UserMedicationsService {
  constructor(
    @InjectRepository(UserMedication)
    private readonly userMedRepo: Repository<UserMedication>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly notificationService: NotificationService,
  ) {}

  private async updateExpiredMedication(medication: UserMedication): Promise<boolean> {
    const today = new Date().toISOString().split('T')[0];
    const expiryDate = new Date(medication.expiryDate).toISOString().split('T')[0];
    
    if (expiryDate <= today && 
        medication.status !== MedicationStatus.DONATED && 
        medication.status !== MedicationStatus.EXPIRED) {
      
      await this.userMedRepo
        .createQueryBuilder()
        .update(UserMedication)
        .set({ status: MedicationStatus.EXPIRED })
        .where('id = :id', { id: medication.id })
        .andWhere('status IN (:...statuses)', { 
          statuses: [MedicationStatus.ACTIVE, MedicationStatus.AVAILABLE_FOR_DONATION] 
        })
        .execute();
      
      const existingNotifications = await this.notificationService.getUserNotifications(medication.user.id);
      const hasNotification = existingNotifications.some(
        n => n.metadata?.medicationId === medication.id && n.type === 'medication_expired'
      );
      
      if (!hasNotification) {
        await this.notificationService.createUserMedicationExpiryNotification(
          medication.user,
          medication.name,
          medication.id,
        );
      }
      
      return true;
    }
    
    return false;
  }

  async findAll(): Promise<UserMedication[]> {
    const today = new Date().toISOString().split('T')[0];
    
    await this.userMedRepo
      .createQueryBuilder()
      .update(UserMedication)
      .set({ status: MedicationStatus.EXPIRED })
      .where('expiryDate <= :today', { today })
      .andWhere('status IN (:...statuses)', { 
        statuses: [MedicationStatus.ACTIVE, MedicationStatus.AVAILABLE_FOR_DONATION] 
      })
      .execute();

    return this.userMedRepo.find({ 
      relations: ['user'],
      order: { id: 'DESC' }
    });
  }

  async getActiveAndAvailableByUser(userId: number): Promise<UserMedication[]> {
    const today = new Date().toISOString().split('T')[0];
    
    await this.userMedRepo
      .createQueryBuilder()
      .update(UserMedication)
      .set({ status: MedicationStatus.EXPIRED })
      .where('userId = :userId', { userId })
      .andWhere('expiryDate <= :today', { today })
      .andWhere('status IN (:...statuses)', { 
        statuses: [MedicationStatus.ACTIVE, MedicationStatus.AVAILABLE_FOR_DONATION] 
      })
      .execute();

    const medications = await this.userMedRepo.find({
      where: {
        user: { id: userId },
        status: In([
          MedicationStatus.ACTIVE,
          MedicationStatus.AVAILABLE_FOR_DONATION,
          MedicationStatus.EXPIRED,
        ]),
      },
      order: { id: 'DESC' },
    });
    
    return medications;
  }

  async findOne(id: number): Promise<UserMedication> {
    let med = await this.userMedRepo.findOne({ where: { id }, relations: ['user'] });
    if (!med) throw new NotFoundException(`UserMedication with id ${id} not found`);
    
    const today = new Date().toISOString().split('T')[0];
    const expiryDate = new Date(med.expiryDate).toISOString().split('T')[0];
    
    if (expiryDate <= today && 
        med.status !== MedicationStatus.DONATED && 
        med.status !== MedicationStatus.EXPIRED) {
      
      await this.userMedRepo
        .createQueryBuilder()
        .update(UserMedication)
        .set({ status: MedicationStatus.EXPIRED })
        .where('id = :id', { id })
        .execute();
      
      const updatedMed = await this.userMedRepo.findOne({ where: { id }, relations: ['user'] });
      if (!updatedMed) throw new NotFoundException(`UserMedication with id ${id} not found after update`);
      med = updatedMed;
    }
    
    return med;
  }

  async create(dto: CreateUserMedicationDto): Promise<UserMedication> {
    const user = await this.userRepo.findOne({ where: { id: dto.userId } });
    if (!user) throw new NotFoundException(`User with id ${dto.userId} not found`);

    const med = this.userMedRepo.create({ ...dto, user });
    const savedMed = await this.userMedRepo.save(med);
    
    await this.updateExpiredMedication(savedMed);
    
    return savedMed;
  }

  async update(id: number, dto: UpdateUserMedicationDto): Promise<UserMedication> {
    const med = await this.findOne(id);

    if (dto.userId) {
      const user = await this.userRepo.findOne({ where: { id: dto.userId } });
      if (!user) throw new NotFoundException(`User with id ${dto.userId} not found`);
      med.user = user;
    }

    Object.assign(med, dto);
    const updatedMed = await this.userMedRepo.save(med);
    
    if (dto.expiryDate) {
      await this.updateExpiredMedication(updatedMed);
    }
    
    return updatedMed;
  }

  async remove(id: number): Promise<void> {
    const med = await this.findOne(id);
    await this.userMedRepo.remove(med);
  }

  async getByUserId(userId: number) {
    const today = new Date().toISOString().split('T')[0];
    
    await this.userMedRepo
      .createQueryBuilder()
      .update(UserMedication)
      .set({ status: MedicationStatus.EXPIRED })
      .where('userId = :userId', { userId })
      .andWhere('expiryDate <= :today', { today })
      .andWhere('status IN (:...statuses)', { 
        statuses: [MedicationStatus.ACTIVE, MedicationStatus.AVAILABLE_FOR_DONATION] 
      })
      .execute();

    return this.userMedRepo.find({
      where: { user: { id: userId } },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async confirmDonation(id: number): Promise<UserMedication> {
    const med = await this.findOne(id);
    med.status = MedicationStatus.DONATED;
    return this.userMedRepo.save(med);
  }

  async cancelDonation(id: number): Promise<UserMedication> {
    const med = await this.findOne(id);
    med.status = MedicationStatus.ACTIVE;
    return this.userMedRepo.save(med);
  }

async checkAndHandleExpiredMedications(): Promise<{ updated: number }> {
  const now = new Date();
  const today = now.toISOString().split('T')[0];

  const expiredMedications = await this.userMedRepo
    .createQueryBuilder('med')
    .leftJoinAndSelect('med.user', 'user')
    .where('med.expiryDate <= :today', { today })
    .andWhere('med.status IN (:...statuses)', { 
      statuses: [MedicationStatus.ACTIVE, MedicationStatus.AVAILABLE_FOR_DONATION] 
    })
    .getMany();

  let updatedCount = 0;
  for (const medication of expiredMedications) {
    medication.status = MedicationStatus.EXPIRED;
    await this.userMedRepo.save(medication);
    updatedCount++;
    
    const existingNotifications = await this.notificationService.getUserNotifications(medication.user.id);
    const hasNotification = existingNotifications.some(
      n => n.metadata?.medicationId === medication.id && n.type === 'medication_expired'
    );
    
    if (!hasNotification) {
      await this.notificationService.createUserMedicationExpiryNotification(
        medication.user,
        medication.name,
        medication.id,
      );
    }
  }
  
  console.log(`Updated ${updatedCount} medications to expired status`);
  return { updated: updatedCount };
}
}