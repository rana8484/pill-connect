import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { DonationRequest, DonationStatus } from './donation-request.entity';
import { User } from '../users/user.entity';
import { Pharmacy } from '../pharmacies/pharmacy.entity';
import { MedicationStatus, UserMedication } from '../user-medications/user-medication.entity';
import { CreateDonationRequestDto } from './dto/create-donation-request.dto';
import { SystemConfigService } from '../admin/systemconfig/system-config.service';

@Injectable()
export class DonationRequestsService {
  constructor(
    @InjectRepository(DonationRequest)
    private readonly donationRequestRepo: Repository<DonationRequest>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Pharmacy)
    private readonly pharmacyRepo: Repository<Pharmacy>,
    @InjectRepository(UserMedication)
    private readonly userMedRepo: Repository<UserMedication>,
    private readonly systemConfigService: SystemConfigService,
  ) {}

  async getAllRequests() {
    return this.donationRequestRepo.find();
  }

  async getRequestsByPharmacy(pharmacyId: number) {
    return this.donationRequestRepo.find({ where: { pharmacy: { id: pharmacyId } } });
  }

async createRequest(dto: CreateDonationRequestDto) {
  const config = await this.systemConfigService.getConfig();
  if (!config.allowDonations) {
    throw new ForbiddenException('Donations are currently disabled.');
  }

  const user = await this.userRepo.findOne({ where: { id: dto.userId } });
  const pharmacy = await this.pharmacyRepo.findOne({ where: { id: dto.pharmacyId } });
  const userMedication = await this.userMedRepo.findOne({ where: { id: dto.userMedicationId } });

  if (!user || !pharmacy || !userMedication) {
    throw new NotFoundException('User, Pharmacy, or User Medication not found');
  }

  const existing = await this.donationRequestRepo.findOne({
    where: {
      userMedication: { id: userMedication.id },
      status: In([DonationStatus.PENDING, DonationStatus.ACCEPTED]),
    },
  });

  if (existing) {
    throw new Error('This medication is already in a donation request.');
  }

  const newRequest = this.donationRequestRepo.create({
    user,
    pharmacy,
    userMedication,
    status: DonationStatus.PENDING,
  });

  return this.donationRequestRepo.save(newRequest);
}

async updateStatus(id: number, status: DonationStatus) {
  const req = await this.donationRequestRepo.findOne({ 
    where: { id },
    relations: ['userMedication']
  });
  
  if (!req) throw new NotFoundException('Donation request not found');
  
  const config = await this.systemConfigService.getConfig();
  const previousStatus = req.status;
  
  if (!config.allowDonations) {
    if (previousStatus === DonationStatus.PENDING) {
      if (status === DonationStatus.ACCEPTED || status === DonationStatus.REJECTED) {
        throw new ForbiddenException('Donations are disabled. Cannot accept or reject new requests.');
      }
      if (status === DonationStatus.CANCELLED) {
        throw new ForbiddenException('Donations are disabled. Cannot modify pending requests.');
      }
    }
    
    if (previousStatus === DonationStatus.ACCEPTED) {
      if (status === DonationStatus.RECEIVED || status === DonationStatus.CANCELLED) {
      } else {
        throw new ForbiddenException('Donations are disabled. Only marking received or cancelling is allowed.');
      }
    }
    
    if (previousStatus !== DonationStatus.ACCEPTED) {
      throw new ForbiddenException('Donations are disabled. Only completing accepted donations is allowed.');
    }
  }
  
  let isValidTransition = false;
  
  switch (previousStatus) {
    case DonationStatus.PENDING:
      isValidTransition = (
        status === DonationStatus.ACCEPTED ||
        status === DonationStatus.REJECTED || 
        status === DonationStatus.CANCELLED
      );
      break;
      
    case DonationStatus.ACCEPTED:
      isValidTransition = (
        status === DonationStatus.RECEIVED ||
        status === DonationStatus.CANCELLED
      );
      break;
      
    case DonationStatus.REJECTED:
    case DonationStatus.RECEIVED:
    case DonationStatus.CANCELLED:
      isValidTransition = false;
      break;
      
    default:
      isValidTransition = false;
  }
  
  if (!isValidTransition) {
    throw new ForbiddenException(`Invalid status transition from ${previousStatus} to ${status}`);
  }
  
  req.status = status;
  const updatedRequest = await this.donationRequestRepo.save(req);
  
  if (req.userMedication) {
    const userMed = await this.userMedRepo.findOne({
      where: { id: req.userMedication.id }
    });
    
    if (userMed) {
      if (status === DonationStatus.RECEIVED) {
        userMed.status = MedicationStatus.DONATED;
      } else if (status === DonationStatus.CANCELLED && previousStatus === DonationStatus.ACCEPTED) {
        userMed.status = MedicationStatus.ACTIVE;
      } else if (status === DonationStatus.REJECTED && previousStatus === DonationStatus.PENDING) {
        userMed.status = MedicationStatus.ACTIVE;
      } else if (status === DonationStatus.ACCEPTED && previousStatus === DonationStatus.PENDING) {
        userMed.status = MedicationStatus.AVAILABLE_FOR_DONATION;
      }
      await this.userMedRepo.save(userMed);
    }
  }
  
  return updatedRequest;
}

private async updateMedicationStatus(medId: number, oldStatus: DonationStatus, newStatus: DonationStatus) {
  const med = await this.userMedRepo.findOne({ where: { id: medId } });
  if (!med) return;
  
  if (newStatus === DonationStatus.RECEIVED) {
    med.status = MedicationStatus.DONATED;
  } else if (newStatus === DonationStatus.CANCELLED && oldStatus === DonationStatus.ACCEPTED) {
    med.status = MedicationStatus.ACTIVE;
  } else if (newStatus === DonationStatus.REJECTED && oldStatus === DonationStatus.PENDING) {
    med.status = MedicationStatus.ACTIVE;
  } else if (newStatus === DonationStatus.ACCEPTED && oldStatus === DonationStatus.PENDING) {
    med.status = MedicationStatus.AVAILABLE_FOR_DONATION;
  }
  
  await this.userMedRepo.save(med);
}

  async deleteRequest(id: number) {
    return this.donationRequestRepo.delete(id);
  }

  async getNewlyAcceptedByUser(userId: number) {
    const acceptedRequests = await this.donationRequestRepo.find({
      where: { status: DonationStatus.ACCEPTED, user: { id: userId } },
      relations: ['userMedication', 'pharmacy', 'user'], 
      order: { id: 'DESC' },
    });

    const filtered = acceptedRequests.filter(
      req => req.userMedication.status === 'available_for_donation',
    );

    const latestRequestsMap = new Map<number, typeof filtered[0]>();
    filtered.forEach(req => {
      if (!latestRequestsMap.has(req.userMedication.id)) {
        latestRequestsMap.set(req.userMedication.id, req);
      }
    });

    return Array.from(latestRequestsMap.values()).map(req => ({
      donationRequestId: req.id,
      userMedId: req.userMedication.id,
      name: req.userMedication.name,
      type: req.userMedication.type,
      dose: req.userMedication.dose,
      quantity: req.userMedication.quantity,
      expiryDate: req.userMedication.expiryDate,
      status: req.userMedication.status,
      pharmacyName: req.pharmacy.name,
    }));
  }
}