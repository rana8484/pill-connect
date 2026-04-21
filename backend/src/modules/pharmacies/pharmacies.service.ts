import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Pharmacy } from './pharmacy.entity';
import { CreatePharmacyDto } from './dto/create-pharmacy.dto';
import { UpdatePharmacyDto } from './dto/update-pharmacy.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class PharmaciesService {
  constructor(
    @InjectRepository(Pharmacy)
    private readonly pharmacyRepository: Repository<Pharmacy>,
  ) {}

  async findAll(): Promise<Pharmacy[]> {
    return this.pharmacyRepository.find({ relations: ['medications'] });
  }

  async findOne(id: number): Promise<Pharmacy> {
    const pharmacy = await this.pharmacyRepository.findOne({
      where: { id },
      relations: ['medications'],
    });
    if (!pharmacy) throw new NotFoundException(`Pharmacy with id ${id} not found`);
    return pharmacy;
  }

  async create(createPharmacyDto: CreatePharmacyDto): Promise<Pharmacy> {
    try {
      const pharmacy = this.pharmacyRepository.create(createPharmacyDto);

      if (createPharmacyDto.password) {
        pharmacy.password = await bcrypt.hash(createPharmacyDto.password, 10);
      }

      return await this.pharmacyRepository.save(pharmacy);
    } catch (error: any) {
      if (error.code === '23505') {
        if (error.detail?.includes('email')) {
          throw new BadRequestException('Email already exists');
        }
        if (error.detail?.includes('phone')) {
          throw new BadRequestException('Phone number already exists');
        }
        throw new BadRequestException('Duplicate field value detected');
      }
      throw error;
    }
  }

  async update(id: number, updatePharmacyDto: UpdatePharmacyDto): Promise<Pharmacy> {
    const pharmacy = await this.findOne(id);
    const { name, email, phone, latitude, longitude, currentPassword, newPassword } = updatePharmacyDto;

    try {
      if (currentPassword && newPassword) {
        const isMatch = await bcrypt.compare(currentPassword, pharmacy.password);
        if (!isMatch) throw new BadRequestException('Current password is incorrect');

        pharmacy.password = await bcrypt.hash(newPassword, 10);
      }

      if (name) pharmacy.name = name;
      if (email) pharmacy.email = email;
      if (phone !== undefined) pharmacy.phone = phone;
      if (latitude !== undefined) pharmacy.latitude = latitude;
      if (longitude !== undefined) pharmacy.longitude = longitude;

      return await this.pharmacyRepository.save(pharmacy);
    } catch (error: any) {
      if (error.code === '23505') {
        if (error.detail?.includes('email')) {
          throw new BadRequestException('Email already exists');
        }
        if (error.detail?.includes('phone')) {
          throw new BadRequestException('Phone number already exists');
        }
        throw new BadRequestException('Duplicate field value detected');
      }
      throw error;
    }
  }


  async remove(id: number): Promise<void> {
    const pharmacy = await this.findOne(id);
    await this.pharmacyRepository.remove(pharmacy);
  }

  async findPharmaciesWithAvailableMeds(): Promise<Pharmacy[]> {
    const pharmacies = await this.pharmacyRepository.find({
      relations: ['medications'],
    });

    return pharmacies
      .map((pharmacy) => ({
        ...pharmacy,
        medications: pharmacy.medications.filter(
          (med) => med.status === 'available',
        ),
      }))
      .filter((pharmacy) => pharmacy.medications.length > 0);
  }

  async searchAvailableMedications(name: string): Promise<Pharmacy[]> {
    const pharmacies = await this.pharmacyRepository.find({
      relations: ['medications'],
    });

    const searchLower = name.toLowerCase();

    return pharmacies
      .map((pharmacy) => ({
        ...pharmacy,
        medications: pharmacy.medications.filter(
          (med) =>
            med.status === 'available' &&
            med.name.toLowerCase().includes(searchLower),
        ),
      }))
      .filter((pharmacy) => pharmacy.medications.length > 0);
  }
}

