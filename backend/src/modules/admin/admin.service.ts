import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { User } from '../users/user.entity';
import * as bcrypt from 'bcryptjs';
import { CreateUserAdminDto } from './dto/create-user-admin.dto';
import { UpdateUserAdminDto } from './dto/update-user-admin.dto';
import { Pharmacy } from '../pharmacies/pharmacy.entity';
import { UserMedication, MedicationStatus } from '../user-medications/user-medication.entity';
import { PharmacyMedication, PharmacyMedicationStatus } from '../pharmacy-medications/pharmacy-medication.entity';
import { DonationRequest, DonationStatus } from '../donation-requests/donation-request.entity';
import { format, subDays, startOfDay, endOfDay, differenceInHours, parseISO, differenceInDays } from 'date-fns';
import { MedicationStatistics, UserMedicationStatus } from './types/admin.medications.type';
import { Notification as AppNotification, NotificationStatus, NotificationType } from '../notifications/notification.entity';
import { EmailService } from '../auth/email/email.service';
import { SystemConfigService } from './systemconfig/system-config.service';
import { SystemConfig } from './systemconfig/system-config.entity';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Pharmacy)
    private pharmacyRepository: Repository<Pharmacy>,
    @InjectRepository(UserMedication)
    private userMedicationRepository: Repository<UserMedication>,
    @InjectRepository(PharmacyMedication)
    private pharmacyMedicationRepository: Repository<PharmacyMedication>,
    @InjectRepository(DonationRequest)
    private donationRequestRepository: Repository<DonationRequest>,
    @InjectRepository(AppNotification)  
    private notificationRepository: Repository<AppNotification>,
    private readonly emailService: EmailService, 
    private readonly systemConfigService: SystemConfigService,
  ) {}

  async getAllUsers(): Promise<User[]> {
    return this.userRepository.find({
      select: ['id', 'fullName', 'email', 'phone', 'dateOfBirth', 'role', 'createdAt', 'password'],
      order: { createdAt: 'DESC' }
    });
  }

  async createUser(input: CreateUserAdminDto): Promise<User> {

    if (!['user', 'admin'].includes(input.role)) {
      throw new BadRequestException('Role must be either "user" or "admin"');
    }

    const existingUser = await this.userRepository.findOne({
      where: [{ email: input.email }, { phone: input.phone }]
    });
    
    if (existingUser) {
      throw new BadRequestException('User with this email or phone already exists');
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);
    
    const user = this.userRepository.create({
      ...input,
      password: hashedPassword,
    });

    return this.userRepository.save(user);
  }


  async updateUser(id: number, input: UpdateUserAdminDto): Promise<User> {
  const user = await this.userRepository.findOne({ where: { id } });
  if (!user) throw new NotFoundException('User not found');

  const isOAuthUser = !user.password || user.password === null;
  
  if (isOAuthUser && (input.fullName || input.email)) {
    throw new BadRequestException('Cannot change name or email for OAuth users');
  }

  if (isOAuthUser && (input.currentPassword || input.newPassword)) {
    throw new BadRequestException('Cannot change password for OAuth users');
  }

  if (input.email && input.email !== user.email && !isOAuthUser) {
    const existingEmail = await this.userRepository.findOne({
      where: { email: input.email }
    });
    if (existingEmail) {
      throw new BadRequestException('Email already in use');
    }
  }

  if (input.phone && input.phone !== user.phone) {
    const existingPhone = await this.userRepository.findOne({
      where: { phone: input.phone }
    });
    if (existingPhone) {
      throw new BadRequestException('Phone number already in use');
    }
  }

  if (input.newPassword && !isOAuthUser) {
    if (!input.currentPassword) {
      throw new BadRequestException('Current password is required to change password');
    }
    
    const isPasswordValid = await bcrypt.compare(input.currentPassword, user.password);
    if (!isPasswordValid) {
      throw new BadRequestException('Current password is incorrect');
    }

    input.password = await bcrypt.hash(input.newPassword, 10);
    delete input.currentPassword;
    delete input.newPassword;
  }

  delete input.role; 
  
  if (input.fullName !== undefined && !isOAuthUser) user.fullName = input.fullName;
  if (input.email !== undefined && !isOAuthUser) user.email = input.email;
  if (input.phone !== undefined) user.phone = input.phone;
  if (input.dateOfBirth !== undefined) user.dateOfBirth = input.dateOfBirth;
  if (input.password !== undefined && !isOAuthUser) user.password = input.password;
  
  const savedUser = await this.userRepository.save(user);
  
  return {
    ...savedUser,
    role: savedUser.role || 'user'
  };
}

  async deleteUser(id: number): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    
    await this.userRepository.remove(user);
  }

  async getAllPharmacies(): Promise<Pharmacy[]> {
    return this.pharmacyRepository.find({
      select: ['id', 'name', 'email', 'phone', 'latitude', 'longitude', 'createdAt', 'password'],
      order: { id: 'DESC' },
    });
  }

  async createPharmacy(data: {
    name: string;
    email: string;
    password: string;
    phone: string;
    latitude: number;
    longitude: number;
  }): Promise<Pharmacy> {
    const existingEmail = await this.pharmacyRepository.findOne({
      where: { email: data.email },
    });
    if (existingEmail) {
      throw new ConflictException('Email already in use');
    }

    const existingPhone = await this.pharmacyRepository.findOne({
      where: { phone: data.phone },
    });
    if (existingPhone) {
      throw new ConflictException('Phone number already in use');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const pharmacy = this.pharmacyRepository.create({
      ...data,
      password: hashedPassword,
    });

    return await this.pharmacyRepository.save(pharmacy);
  }


async updatePharmacy(id: number, updateData: any): Promise<Pharmacy> {
  const pharmacy = await this.pharmacyRepository.findOne({
    where: { id },
  });

  if (!pharmacy) {
    throw new NotFoundException(`Pharmacy with ID ${id} not found`);
  }

  const isOAuthPharmacy = !pharmacy.password || pharmacy.password === null;

  if (isOAuthPharmacy && (updateData.name || updateData.email)) {
    throw new ConflictException('Cannot change name or email for OAuth pharmacies');
  }

  if (isOAuthPharmacy && (updateData.currentPassword || updateData.newPassword)) {
    throw new BadRequestException('Cannot change password for OAuth pharmacies');
  }

  if (updateData.email && updateData.email !== pharmacy.email && !isOAuthPharmacy) {
    const existingEmail = await this.pharmacyRepository.findOne({
      where: { email: updateData.email },
    });
    if (existingEmail) {
      throw new ConflictException('Email already in use');
    }
  }

  if (updateData.phone && updateData.phone !== pharmacy.phone) {
    const existingPhone = await this.pharmacyRepository.findOne({
      where: { phone: updateData.phone },
    });
    if (existingPhone) {
      throw new ConflictException('Phone number already in use');
    }
  }

  if (updateData.newPassword && !isOAuthPharmacy) {
    if (!updateData.currentPassword) {
      throw new BadRequestException('Current password is required to set a new password');
    }

    const isValidPassword = await bcrypt.compare(
      updateData.currentPassword,
      pharmacy.password,
    );
    if (!isValidPassword) {
      throw new BadRequestException('Current password is incorrect');
    }

    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~])[A-Za-z\d!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~]{8,32}$/;
    if (!strongPasswordRegex.test(updateData.newPassword)) {
      throw new BadRequestException(
        'Password must be 8-32 characters with uppercase, lowercase, number, and special character',
      );
    }

    updateData.password = await bcrypt.hash(updateData.newPassword, 10);
    delete updateData.newPassword;
    delete updateData.currentPassword;
  }

  if (isOAuthPharmacy) {
    delete updateData.name;
    delete updateData.email;
  }

  const allowedFields = ['name', 'email', 'phone', 'latitude', 'longitude', 'password'];
  allowedFields.forEach(field => {
    if (updateData[field] !== undefined) {
      if (isOAuthPharmacy && (field === 'name' || field === 'email' || field === 'password')) {
        return; 
      }
      pharmacy[field] = updateData[field];
    }
  });

  const savedPharmacy = await this.pharmacyRepository.save(pharmacy);
  
  return {
    ...savedPharmacy,
    id: savedPharmacy.id,
    name: savedPharmacy.name || pharmacy.name, 
    email: savedPharmacy.email || pharmacy.email,
    phone: savedPharmacy.phone || pharmacy.phone,
    latitude: savedPharmacy.latitude,
    longitude: savedPharmacy.longitude,
    createdAt: savedPharmacy.createdAt,
  };
}

  async deletePharmacy(id: number): Promise<boolean> {
    const pharmacy = await this.pharmacyRepository.findOne({
      where: { id },
    });

    if (!pharmacy) {
      throw new NotFoundException(`Pharmacy with ID ${id} not found`);
    }

    await this.pharmacyRepository.remove(pharmacy);
    return true;
  }

  async getDailyDonations(days: number = 7) {
    const startDate = startOfDay(subDays(new Date(), days - 1));
    const endDate = endOfDay(new Date());

    const allDonations = await this.donationRequestRepository.find({
      where: {
        createdAt: Between(startDate, endDate),
      },
    });

    const result: { 
      date: Date; 
      received: number;
      pending: number;
      accepted: number;
      rejected: number;
      cancelled: number;
    }[] = [];

    for (let i = days - 1; i >= 0; i--) {
      const currentDate = subDays(new Date(), i);
      result.push({
        date: currentDate,
        received: 0,
        pending: 0,
        accepted: 0,
        rejected: 0,
        cancelled: 0,
      });
    }

    allDonations.forEach(donation => {
      if (!donation.createdAt) return;
      
      const donationDate = startOfDay(donation.createdAt);
      const today = startOfDay(new Date());
      const daysDiff = Math.floor(differenceInDays(today, donationDate));
      
      if (daysDiff < 0 || daysDiff >= days) return;
      
      const dayIndex = days - 1 - daysDiff;
      
      switch (donation.status) {
        case DonationStatus.RECEIVED:
          result[dayIndex].received++;
          break;
        case DonationStatus.PENDING:
          result[dayIndex].pending++;
          break;
        case DonationStatus.ACCEPTED:
          result[dayIndex].accepted++;
          break;
        case DonationStatus.REJECTED:
          result[dayIndex].rejected++;
          break;
        case DonationStatus.CANCELLED:
          result[dayIndex].cancelled++;
          break;
      }
    });

    return result;
  }

  async getSystemActivity(days: number = 30) {
    const dailyData: { day: Date; userRegistrations: number; pharmacyRegistrations: number; donations: number }[] = [];

    for (let i = 0; i < days; i++) {
      const currentDate = subDays(new Date(), i);
      const dateString = format(currentDate, 'yyyy-MM-dd');
      const startOfDayDate = startOfDay(currentDate);
      const endOfDayDate = endOfDay(currentDate);

      const [userRegistrations, pharmacyRegistrations, donations] = await Promise.all([
        this.userRepository.count({
          where: {
            createdAt: Between(startOfDayDate, endOfDayDate)
          }
        }),
        this.pharmacyRepository.count({
          where: {
            createdAt: Between(startOfDayDate, endOfDayDate)
          }
        }),
        this.donationRequestRepository.count({
          where: {
            status: DonationStatus.RECEIVED,
            updatedAt: Between(startOfDayDate, endOfDayDate)
          }
        })
      ]);

      dailyData.unshift({
        day: currentDate,
        userRegistrations,
        pharmacyRegistrations,
        donations,
      });
    }

    return dailyData;
  }

  async getDashboardStats() {
    const today = startOfDay(new Date());
    const tomorrow = endOfDay(new Date());

    const pendingStatus = 'pending' as any;
    const receivedStatus = 'received' as any;

    const [
      totalUsers,
      totalPharmacies,
      pendingRequests,
      dailyDonations,
    ] = await Promise.all([
      this.userRepository.count(),
      this.pharmacyRepository.count(),
      this.donationRequestRepository.count({ 
        where: { status: pendingStatus }
      }),
      this.donationRequestRepository.count({
        where: {
          status: receivedStatus,
          updatedAt: Between(today, tomorrow),
        },
      }),
    ]);

    return {
      totalUsers,
      totalPharmacies,
      dailyDonations,
      pendingRequests,
    };
  }

  async getTopMedications(limit: number = 5) {
    const receivedStatus = 'received' as any;
    const donatedStatus = 'donated' as any;

    const donatedMedications = await this.userMedicationRepository.find({
      where: { status: donatedStatus },
      relations: ['donationRequests'], 
    });

    const medicationStats: { 
      [key: string]: { 
        donationCount: number; 
        totalQuantity: number;
      } 
    } = {};

    donatedMedications.forEach(medication => {
      const receivedDonations = medication.donationRequests?.filter(
        donation => donation.status === receivedStatus
      ) || [];

      if (receivedDonations.length > 0) {
        if (!medicationStats[medication.name]) {
          medicationStats[medication.name] = {
            donationCount: 0,
            totalQuantity: 0,
          };
        }

        medicationStats[medication.name].donationCount += receivedDonations.length;
        medicationStats[medication.name].totalQuantity += medication.quantity;
      }
    });

    const result = Object.entries(medicationStats)
      .map(([name, stats]) => ({
        name,
        donationCount: stats.donationCount,
        totalQuantity: stats.totalQuantity,
      }))
      .sort((a, b) => b.donationCount - a.donationCount)
      .slice(0, limit);

    return result;
  }

  async getPharmacyPerformance() {
    const pharmacies = await this.pharmacyRepository.find({
      relations: ['donationRequests', 'medications'],
    });

    const performanceData = pharmacies.map(pharmacy => {
    
      const allDonationRequests = pharmacy.donationRequests || [];

      const acceptedRequests = allDonationRequests.filter(
        donation => donation.status === 'accepted'
      ).length;
      
      const receivedRequests = allDonationRequests.filter(
        donation => donation.status === 'received'
      ).length;
      
      const rejectedRequests = allDonationRequests.filter(
        donation => donation.status === 'rejected'
      ).length;
      
      const pendingRequests = allDonationRequests.filter(
        donation => donation.status === 'pending'
      ).length;
      
      const cancelledRequests = allDonationRequests.filter(
        donation => donation.status === 'cancelled'
      ).length;
      
      const totalRequests = allDonationRequests.length;
      
  
      const acceptedPercentage = totalRequests > 0 ? 
        Math.round((acceptedRequests / totalRequests) * 100) : 0;
      
      const receivedPercentage = totalRequests > 0 ? 
        Math.round((receivedRequests / totalRequests) * 100) : 0;
      
      const rejectedPercentage = totalRequests > 0 ? 
        Math.round((rejectedRequests / totalRequests) * 100) : 0;

      const dispensedMedications = pharmacy.medications?.filter(
        medication => medication.status === 'dispensed'
      ).length || 0;
      
      const dispensedPercentage = receivedRequests > 0 ? 
        Math.round((dispensedMedications / receivedRequests) * 100) : 0;
      
      return {
        id: pharmacy.id,
        name: pharmacy.name,
        totalDonationRequests: totalRequests,
        acceptedRequests,
        receivedRequests,
        rejectedRequests,
        pendingRequests,
        cancelledRequests,
        acceptedPercentage,
        receivedPercentage,
        rejectedPercentage,
        dispensedMedications,
        dispensedPercentage,
      };
    }).sort((a, b) => b.receivedPercentage - a.receivedPercentage); 

    return performanceData;
  }

   async getAllMedications(search?: string) {
    try {
      console.log("Getting all medications with search:", search);
      
      const userMedications = await this.userMedicationRepository.find({
        relations: ['user'],
        order: { createdAt: 'DESC' },
      });
      
      for (const medication of userMedications) {
        if (this.isMedicationExpired(medication.expiryDate) && 
            medication.status !== 'donated' && 
            medication.status !== 'expired') {
          medication.status = 'expired' as any;
          await this.userMedicationRepository.save(medication);
        }
      }
      
      const pharmacyMedications = await this.pharmacyMedicationRepository.find({
        relations: ['pharmacy'],
        order: { createdAt: 'DESC' },
      });
      
      const allMedications = [
        ...userMedications.map(med => ({
          ...med,
          source: 'user' as const,
          isExpired: this.isMedicationExpired(med.expiryDate),
          isDuplicate: false,
          duplicateCount: 0,
        })),
        ...pharmacyMedications.map(med => ({
          ...med,
          source: 'pharmacy' as const,
          isExpired: this.isMedicationExpired(med.expiryDate),
          isDuplicate: false,
          duplicateCount: 0,
        })),
      ];
      
      let filtered = allMedications;
      
      if (search) {
        const searchLower = search.toLowerCase();
        filtered = filtered.filter(med =>
          med.name.toLowerCase().includes(searchLower) ||
          med.type.toLowerCase().includes(searchLower) ||
          med.dose.toLowerCase().includes(searchLower) ||
          (med.source === 'user' && med.user?.fullName?.toLowerCase().includes(searchLower)) ||
          (med.source === 'pharmacy' && med.pharmacy?.name?.toLowerCase().includes(searchLower))
        );
      }
      
      console.log(`Returning ${filtered.length} medications`);
      return filtered;
      
    } catch (error) {
      console.error("Error in getAllMedications:", error);
      throw error;
    }
  }

  async getUserMedications(userId?: number) {
    const query = this.userMedicationRepository
      .createQueryBuilder('med')
      .leftJoinAndSelect('med.user', 'user')
      .orderBy('med.createdAt', 'DESC');

    if (userId) {
      query.where('med.userId = :userId', { userId });
    }

    const medications = await query.getMany();

    return medications.map(med => ({
      ...med,
      source: 'user' as const,
      isExpired: this.isMedicationExpired(med.expiryDate),
    }));
  }

  async getPharmacyMedications(pharmacyId?: number) {
    const query = this.pharmacyMedicationRepository
      .createQueryBuilder('med')
      .leftJoinAndSelect('med.pharmacy', 'pharmacy')
      .orderBy('med.createdAt', 'DESC');

    if (pharmacyId) {
      query.where('med.pharmacyId = :pharmacyId', { pharmacyId });
    }

    const medications = await query.getMany();

    return medications.map(med => ({
      ...med,
      source: 'pharmacy' as const,
      isExpired: this.isMedicationExpired(med.expiryDate),
    }));
  }

  async deleteMedication(id: number, source: 'user' | 'pharmacy', reason?: string) {
    if (source === 'user') {
      const medication = await this.userMedicationRepository.findOne({
        where: { id },
        relations: ['user'],
      });

      if (!medication) {
        throw new NotFoundException(`User medication with ID ${id} not found`);
      }

      console.log(`Admin deleted user medication: ${medication.name}, Reason: ${reason}`);
      
      await this.userMedicationRepository.remove(medication);
      return true;
    } else {
      const medication = await this.pharmacyMedicationRepository.findOne({
        where: { id },
        relations: ['pharmacy'],
      });

      if (!medication) {
        throw new NotFoundException(`Pharmacy medication with ID ${id} not found`);
      }

      console.log(`Admin deleted pharmacy medication: ${medication.name}, Reason: ${reason}`);
      
      await this.pharmacyMedicationRepository.remove(medication);
      return true;
    }
  }

  async getMedicationStatistics(): Promise<MedicationStatistics> {
    const [
      totalUserMeds,
      totalPharmacyMeds,
      expiredUserMeds,
      expiredPharmacyMeds,
      donatedMeds,
      dispensedMeds,
    ] = await Promise.all([
      this.userMedicationRepository.count(),
      this.pharmacyMedicationRepository.count(),
      this.userMedicationRepository
        .createQueryBuilder('med')
        .where('med.expiryDate < :today', { today: new Date().toISOString().split('T')[0] })
        .getCount(),
      this.pharmacyMedicationRepository
        .createQueryBuilder('med')
        .where('med.expiryDate < :today', { today: new Date().toISOString().split('T')[0] })
        .getCount(),
      this.userMedicationRepository.count({ 
        where: { status: 'donated' as any } 
      }),
      this.pharmacyMedicationRepository.count({ 
        where: { status: 'dispensed' as any } 
      }),
    ]);

    const userMeds = await this.userMedicationRepository.find();
    const pharmacyMeds = await this.pharmacyMedicationRepository.find();
    
    const allMeds = [...userMeds, ...pharmacyMeds];
    const medicationCounts = new Map<string, number>();
    
    allMeds.forEach(med => {
      const key = med.name;
      const count = medicationCounts.get(key) || 0;
      medicationCounts.set(key, count + 1);
    });

    const topMedications = Array.from(medicationCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));

    return {
      totalMedications: totalUserMeds + totalPharmacyMeds,
      userMedications: totalUserMeds,
      pharmacyMedications: totalPharmacyMeds,
      expiredMedications: expiredUserMeds + expiredPharmacyMeds,
      donatedMedications: donatedMeds,
      dispensedMedications: dispensedMeds,
      topMedications,
    };
  }

  private isMedicationExpired(expiryDate: string): boolean {
    const today = new Date().toISOString().split('T')[0];
    return expiryDate <= today;
  }

  async getAllDonationRequests(filter?: {
    status?: DonationStatus;
    userId?: number;
    pharmacyId?: number;
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
  }) {
    const query = this.donationRequestRepository
      .createQueryBuilder('request')
      .leftJoinAndSelect('request.user', 'user')
      .leftJoinAndSelect('request.pharmacy', 'pharmacy')
      .leftJoinAndSelect('request.userMedication', 'userMedication')
      .orderBy('request.createdAt', 'DESC');

    if (filter?.status) {
      query.andWhere('request.status = :status', { status: filter.status });
    }

    if (filter?.userId) {
      query.andWhere('request.userId = :userId', { userId: filter.userId });
    }

    if (filter?.pharmacyId) {
      query.andWhere('request.pharmacyId = :pharmacyId', { pharmacyId: filter.pharmacyId });
    }

    if (filter?.startDate) {
      query.andWhere('request.createdAt >= :startDate', { startDate: startOfDay(parseISO(filter.startDate)) });
    }

    if (filter?.endDate) {
      query.andWhere('request.createdAt <= :endDate', { endDate: endOfDay(parseISO(filter.endDate)) });
    }

    if (filter?.limit) {
      query.take(filter.limit);
    }

    if (filter?.offset) {
      query.skip(filter.offset);
    }

    const requests = await query.getMany();

    return requests.map(request => ({
      id: request.id,
      status: request.status,
      createdAt: request.createdAt ? request.createdAt.toISOString() : null,
      userName: request.user?.fullName || 'Unknown User',
      userEmail: request.user?.email || 'N/A',
      pharmacyName: request.pharmacy?.name || 'Unknown Pharmacy',
      pharmacyEmail: request.pharmacy?.email || 'N/A',
      medicationName: request.userMedication?.name || 'Unknown Medication',
      medicationType: request.userMedication?.type || 'N/A',
      medicationDose: request.userMedication?.dose || 'N/A',
      medicationQuantity: request.userMedication?.quantity || 0,
      medicationExpiryDate: request.userMedication?.expiryDate || 'N/A',
      medicationStatus: request.userMedication?.status || 'N/A',
    }));
  }

  async updateDonationRequestStatus(
    id: number,
    status: DonationStatus,
    adminNotes?: string,
    forceUpdate?: boolean
  ) {
    const request = await this.donationRequestRepository.findOne({
      where: { id },
      relations: ['user', 'pharmacy', 'userMedication'],
    });

    if (!request) {
      throw new NotFoundException(`Donation request with ID ${id} not found`);
    }

    const validTransitions: Record<DonationStatus, DonationStatus[]> = {
      [DonationStatus.PENDING]: [DonationStatus.ACCEPTED, DonationStatus.REJECTED, DonationStatus.CANCELLED],
      [DonationStatus.ACCEPTED]: [DonationStatus.RECEIVED, DonationStatus.CANCELLED],
      [DonationStatus.REJECTED]: [DonationStatus.PENDING],
      [DonationStatus.RECEIVED]: [],
      [DonationStatus.CANCELLED]: [DonationStatus.PENDING],
    };

    if (!forceUpdate && !validTransitions[request.status]?.includes(status)) {
      throw new BadRequestException(
        `Invalid status transition from ${request.status} to ${status}`
      );
    }

    if (status === DonationStatus.RECEIVED) {
      if (request.status !== DonationStatus.ACCEPTED) {
        throw new BadRequestException('Only accepted donations can be marked as received');
      }

      if (request.userMedication?.status !== 'available_for_donation') {
        throw new BadRequestException('Medication is no longer available for donation');
      }

      request.userMedication.status = 'donated' as any;
      await this.userMedicationRepository.save(request.userMedication);

      const pharmacyMedication = this.pharmacyMedicationRepository.create({
        pharmacy: request.pharmacy,
        name: request.userMedication.name,
        type: request.userMedication.type,
        dose: request.userMedication.dose,
        quantity: request.userMedication.quantity,
        expiryDate: request.userMedication.expiryDate,
        status: 'available' as any,
      });
      await this.pharmacyMedicationRepository.save(pharmacyMedication);
    }

    const previousStatus = request.status;
    request.status = status;
    
    if (adminNotes) {
      (request as any).adminNotes = adminNotes;
      (request as any).adminUpdatedAt = new Date();
    }

    const updatedRequest = await this.donationRequestRepository.save(request);

    console.log(`Admin updated donation request ${id}: ${previousStatus} → ${status}`);

    return {
      success: true,
      message: `Donation request updated from ${previousStatus} to ${status}`,
      request: {
        id: updatedRequest.id,
        status: updatedRequest.status,
        adminNotes: (updatedRequest as any).adminNotes,
      },
    };
  }

  async getDonationFlowAnalytics(period: string = 'month') {
    const today = new Date();
    let startDate: Date;

    switch (period) {
      case 'week':
        startDate = subDays(today, 7);
        break;
      case 'month':
        startDate = subDays(today, 30);
        break;
      case 'year':
        startDate = subDays(today, 365);
        break;
      default:
        startDate = subDays(today, 30);
    }

    const allRequests = await this.donationRequestRepository.find({
      where: { createdAt: Between(startDate, today) },
      relations: ['user', 'pharmacy'],
    });

    const totalRequests = allRequests.length;
    const acceptedRequests = allRequests.filter(r => r.status === DonationStatus.ACCEPTED).length;
    const rejectedRequests = allRequests.filter(r => r.status === DonationStatus.REJECTED).length;
    const pendingRequests = allRequests.filter(r => r.status === DonationStatus.PENDING).length;
    const receivedRequests = allRequests.filter(r => r.status === DonationStatus.RECEIVED).length;
    const cancelledRequests = allRequests.filter(r => r.status === DonationStatus.CANCELLED).length;

    const completedRequests = allRequests.filter(r => 
      [DonationStatus.RECEIVED, DonationStatus.CANCELLED, DonationStatus.REJECTED].includes(r.status)
    );

    let totalProcessingHours = 0;
    completedRequests.forEach(request => {
      if (request.createdAt) {
        const updatedAt = (request as any).updatedAt || new Date();
        const hours = differenceInHours(updatedAt, request.createdAt);
        totalProcessingHours += hours;
      }
    });

    const averageProcessingTime = completedRequests.length > 0 
      ? totalProcessingHours / completedRequests.length 
      : 0;

    const conversionRate = totalRequests > 0 
      ? (receivedRequests / totalRequests) * 100 
      : 0;

    const pharmacyCounts = new Map<number, { count: number; name: string }>();
    allRequests.forEach(request => {
      if (request.pharmacy) {
        const current = pharmacyCounts.get(request.pharmacy.id) || { count: 0, name: request.pharmacy.name };
        current.count++;
        pharmacyCounts.set(request.pharmacy.id, current);
      }
    });

    let topPharmacy = { pharmacyId: 0, pharmacyName: 'None', count: 0 };
    pharmacyCounts.forEach((value, key) => {
      if (value.count > topPharmacy.count) {
        topPharmacy = { pharmacyId: key, pharmacyName: value.name, count: value.count };
      }
    });

    const userCounts = new Map<number, { count: number; name: string }>();
    allRequests.forEach(request => {
      if (request.user) {
        const current = userCounts.get(request.user.id) || { count: 0, name: request.user.fullName };
        current.count++;
        userCounts.set(request.user.id, current);
      }
    });

    let topUser = { userId: 0, userName: 'None', count: 0 };
    userCounts.forEach((value, key) => {
      if (value.count > topUser.count) {
        topUser = { userId: key, userName: value.name, count: value.count };
      }
    });

    const weeklyTrend: { week: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(today, i);
      const weekStart = format(startOfDay(date), 'MMM dd');
      const weekEnd = format(endOfDay(date), 'MMM dd');
      const weekLabel = `${weekStart} - ${weekEnd}`;
      
      const dayRequests = allRequests.filter(request => {
        if (!request.createdAt) return false;
        const requestDate = format(request.createdAt, 'yyyy-MM-dd');
        const targetDate = format(date, 'yyyy-MM-dd');
        return requestDate === targetDate;
      });

      weeklyTrend.push({
        week: weekLabel,
        count: dayRequests.length,
      });
    }

    const monthlyBreakdown: { month: string; accepted: number; rejected: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const date = subDays(today, i * 30);
      const monthLabel = format(date, 'MMM yyyy');
      
      const monthRequests = allRequests.filter(request => {
        if (!request.createdAt) return false;
        const requestMonth = format(request.createdAt, 'MMM yyyy');
        return requestMonth === monthLabel;
      });

      monthlyBreakdown.push({
        month: monthLabel,
        accepted: monthRequests.filter(r => r.status === DonationStatus.ACCEPTED).length,
        rejected: monthRequests.filter(r => r.status === DonationStatus.REJECTED).length,
      });
    }

    return {
      totalRequests,
      acceptedRequests,
      rejectedRequests,
      pendingRequests,
      receivedRequests,
      cancelledRequests,
      averageProcessingTime: parseFloat(averageProcessingTime.toFixed(2)),
      conversionRate: parseFloat(conversionRate.toFixed(2)),
      topPharmacyByRequests: topPharmacy,
      topUserByDonations: topUser,
      weeklyTrend,
      monthlyBreakdown,
    };
  }

  async getDonationRequestStats(days: number = 30) {
    const startDate = subDays(new Date(), days);
    
    const requests = await this.donationRequestRepository.find({
      where: { createdAt: Between(startDate, new Date()) },
    });

    const dailyStats: Record<string, Record<DonationStatus, number>> = {};
    
    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dateKey = format(date, 'yyyy-MM-dd');
      dailyStats[dateKey] = {
        [DonationStatus.PENDING]: 0,
        [DonationStatus.ACCEPTED]: 0,
        [DonationStatus.REJECTED]: 0,
        [DonationStatus.RECEIVED]: 0,
        [DonationStatus.CANCELLED]: 0,
      };
    }

    requests.forEach(request => {
      if (!request.createdAt) return;
      const dateKey = format(request.createdAt, 'yyyy-MM-dd');
      if (dailyStats[dateKey]) {
        dailyStats[dateKey][request.status]++;
      }
    });

    const chartData = Object.entries(dailyStats).map(([date, stats]) => ({
      date,
      pending: stats[DonationStatus.PENDING],
      accepted: stats[DonationStatus.ACCEPTED],
      rejected: stats[DonationStatus.REJECTED],
      received: stats[DonationStatus.RECEIVED],
      cancelled: stats[DonationStatus.CANCELLED],
    }));

    return {
      chartData,
      total: requests.length,
      statusSummary: {
        pending: requests.filter(r => r.status === DonationStatus.PENDING).length,
        accepted: requests.filter(r => r.status === DonationStatus.ACCEPTED).length,
        rejected: requests.filter(r => r.status === DonationStatus.REJECTED).length,
        received: requests.filter(r => r.status === DonationStatus.RECEIVED).length,
        cancelled: requests.filter(r => r.status === DonationStatus.CANCELLED).length,
      },
    };
  }

async sendAnnouncementNotification(data: {
  title: string;
  message: string;
  priority: string;
  target: 'all' | 'users' | 'pharmacies' | 'admins';
}) {
  console.log('Sending announcement as notification:', data);
  
  let targetUsers: User[] = [];
  let targetPharmacies: Pharmacy[] = [];
  
  switch (data.target) {
    case 'all':
      targetUsers = await this.userRepository.find();
      targetPharmacies = await this.pharmacyRepository.find();
      break;
    
    case 'users':
      targetUsers = await this.userRepository.find();
      break;
    
    case 'pharmacies':
      targetPharmacies = await this.pharmacyRepository.find();
      break;
    
    case 'admins':
      targetUsers = await this.userRepository.find({ 
        where: { role: 'admin' } 
      });
      break;
  }
  
  const notifications: AppNotification[] = [];
  
  for (const user of targetUsers) {
    const notification = new AppNotification();
    notification.type = NotificationType.ANNOUNCEMENT;
    notification.title = data.title;
    notification.message = data.message;
    notification.userId = user.id;
    notification.status = NotificationStatus.UNREAD;
    notification.dismissed = false;
    notification.metadata = {
      priority: data.priority,
      target: data.target,
      announcementType: 'system_announcement',
    };
    notifications.push(notification);
  }
  
  for (const pharmacy of targetPharmacies) {
    const notification = new AppNotification();
    notification.type = NotificationType.ANNOUNCEMENT;
    notification.title = data.title;
    notification.message = data.message;
    notification.pharmacyId = pharmacy.id;
    notification.status = NotificationStatus.UNREAD;
    notification.dismissed = false;
    notification.metadata = {
      priority: data.priority,
      target: data.target,
      announcementType: 'system_announcement',
    };
    notifications.push(notification);
  }
  
  if (notifications.length > 0) {
    await this.notificationRepository.save(notifications);
  }
  
  return {
    success: true,
    message: `Announcement sent as notification to ${targetUsers.length} users and ${targetPharmacies.length} pharmacies`,
    totalRecipients: targetUsers.length + targetPharmacies.length,
    timestamp: new Date().toISOString(),
  };
}

  async sendEmailBroadcast(data: {
    subject: string;
    body: string;
    recipientType: 'all' | 'users' | 'pharmacies' | 'admins';

  }) {
    console.log(`Starting email broadcast: ${data.subject}`);
    
    let recipients: { email: string; name?: string }[] = [];
    
    switch (data.recipientType) {
      case 'all':
        const [users, pharmacies] = await Promise.all([
          this.userRepository.find({
            select: ['id', 'email', 'fullName']
          }),
          this.pharmacyRepository.find({
            select: ['id', 'email', 'name']
          })
        ]);
        
        recipients = [
          ...users.map(u => ({ 
            email: u.email, 
            name: u.fullName 
          })),
          ...pharmacies.map(p => ({ 
            email: p.email, 
            name: p.name 
          }))
        ];
        break;
      
      case 'users':
        const usersList = await this.userRepository.find({
          select: ['id', 'email', 'fullName']
        });
        recipients = usersList.map(u => ({ 
          email: u.email, 
          name: u.fullName 
        }));
        break;
      
      case 'pharmacies':
        const pharmaciesList = await this.pharmacyRepository.find({
          select: ['id', 'email', 'name']
        });
        recipients = pharmaciesList.map(p => ({ 
          email: p.email, 
          name: p.name 
        }));
        break;
      
      case 'admins':
        const admins = await this.userRepository.find({
          where: { role: 'admin' },
          select: ['id', 'email', 'fullName']
        });
        recipients = admins.map(a => ({ 
          email: a.email, 
          name: a.fullName 
        }));
        break;
    }
    
    const validRecipients = recipients.filter(recipient => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(recipient.email);
    });
    
    console.log(`Found ${validRecipients.length} valid recipients for email broadcast`);
    
    if (validRecipients.length === 0) {
      return {
        success: false,
        message: 'No valid recipients found for email broadcast',
        summary: {
          totalRecipients: 0,
          successfullySent: 0,
          failedToSend: 0,
          sentEmails: [],
          failedEmails: [],
        },
        timestamp: new Date().toISOString(),
      };
    }
    
    const result = await this.emailService.sendEmailBroadcast(
      validRecipients,
      data.subject,
      data.body,
    );
    
    return {
      success: true,
      message: `Email broadcast completed. ${result.sent.length} emails sent successfully, ${result.failed.length} failed.`,
      summary: {
        totalRecipients: result.total,
        successfullySent: result.sent.length,
        failedToSend: result.failed.length,
        sentEmails: result.sent,
        failedEmails: result.failed,
      },
      timestamp: new Date().toISOString(),
    };
  }

  async getSystemConfig() {
    try {
      const config = await this.systemConfigService.getConfig();
      if (!config) {
        throw new NotFoundException('System configuration not found');
      }
      return {
        allowNewRegistrations: config.allowNewRegistrations,
        allowDonations: config.allowDonations,
        updatedAt: config.updatedAt.toISOString(),
      };
    } catch (error) {
      console.error('Error getting system config:', error);
      return {
        maintenanceMode: false,
        allowNewRegistrations: true,
        allowDonations: true,
        maintenanceMessage: 'System is under maintenance. Please try again later.',
        updatedAt: new Date().toISOString(),
      };
    }
  }

  async updateSystemConfig(configData: any) {
    try {
      if (typeof configData !== 'object') {
        throw new BadRequestException('Invalid configuration data');
      }

      const currentConfig = await this.systemConfigService.getConfig();
      
      const updateData: Partial<SystemConfig> = {};
      
      if (configData.allowNewRegistrations !== undefined) {
        updateData.allowNewRegistrations = Boolean(configData.allowNewRegistrations);
      }
      
      if (configData.allowDonations !== undefined) {
        updateData.allowDonations = Boolean(configData.allowDonations);
      }
      
      const updatedConfig = await this.systemConfigService.updateConfig(updateData);
      
      return {
        success: true,
        message: 'System configuration updated successfully',
        config: {
          allowNewRegistrations: updatedConfig.allowNewRegistrations,
          allowDonations: updatedConfig.allowDonations,
          updatedAt: updatedConfig.updatedAt.toISOString(),
        },
      };
    } catch (error) {
      console.error('Error updating system config:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update system configuration',
        config: null,
      };
    }
  }

  async createBackup() {
  console.log('Creating comprehensive system backup...');
  
  try {
    const [
      users,
      pharmacies,
      userMedications,
      pharmacyMedications,
      donationRequests,
      notifications,
      systemConfigs,
    ] = await Promise.all([
      this.userRepository.find({
        relations: ['medications', 'donationRequests', 'notifications'],
      }),
      this.pharmacyRepository.find({
        relations: ['medications', 'donationRequests', 'notifications'],
      }),
      this.userMedicationRepository.find({
        relations: ['user', 'donationRequests'],
      }),
      this.pharmacyMedicationRepository.find({
        relations: ['pharmacy'],
      }),
      this.donationRequestRepository.find({
        relations: ['user', 'pharmacy', 'userMedication'],
      }),
      this.notificationRepository.find({
        relations: ['user', 'pharmacy'],
      }),
      this.systemConfigService.getConfigBackUp(),
    ]);

    const backupData = {
      metadata: {
        version: '1.0',
        backupDate: new Date().toISOString(),
        system: 'Pill Connect',
        totalRecords: {
          users: users.length,
          pharmacies: pharmacies.length,
          userMedications: userMedications.length,
          pharmacyMedications: pharmacyMedications.length,
          donationRequests: donationRequests.length,
          notifications: notifications.length,
          systemConfigs: systemConfigs ? 1 : 0,
        },
      },
      data: {
        users: users.map(user => ({
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          password: user.password,
          role: user.role,
          phone: user.phone,
          dateOfBirth: user.dateOfBirth,
          resetOtpHash: user.resetOtpHash,
          resetOtpExpiry: user.resetOtpExpiry,
          refreshToken: user.refreshToken,
          refreshTokenExpiry: user.refreshTokenExpiry,
          createdAt: user.createdAt,
        })),
        pharmacies: pharmacies.map(pharmacy => ({
          id: pharmacy.id,
          name: pharmacy.name,
          email: pharmacy.email,
          password: pharmacy.password,
          latitude: pharmacy.latitude,
          longitude: pharmacy.longitude,
          phone: pharmacy.phone,
          resetOtpHash: pharmacy.resetOtpHash,
          resetOtpExpiry: pharmacy.resetOtpExpiry,
          refreshToken: pharmacy.refreshToken,
          refreshTokenExpiry: pharmacy.refreshTokenExpiry,
          createdAt: pharmacy.createdAt,
        })),
        userMedications: userMedications.map(med => ({
          id: med.id,
          name: med.name,
          type: med.type,
          dose: med.dose,
          expiryDate: med.expiryDate,
          quantity: med.quantity,
          status: med.status,
          userId: med.user?.id,
          createdAt: med.createdAt,
        })),
        pharmacyMedications: pharmacyMedications.map(med => ({
          id: med.id,
          name: med.name,
          type: med.type,
          dose: med.dose,
          expiryDate: med.expiryDate,
          quantity: med.quantity,
          status: med.status,
          pharmacyId: med.pharmacy?.id,
          createdAt: med.createdAt,
        })),
        donationRequests: donationRequests.map(req => ({
          id: req.id,
          userId: req.user?.id,
          pharmacyId: req.pharmacy?.id,
          userMedicationId: req.userMedication?.id,
          status: req.status,
          createdAt: req.createdAt,
          updatedAt: req.updatedAt,
        })),
        notifications: notifications.map(notif => ({
          id: notif.id,
          type: notif.type,
          title: notif.title,
          message: notif.message,
          status: notif.status,
          userId: notif.user?.id,
          pharmacyId: notif.pharmacy?.id,
          dismissed: notif.dismissed,
          metadata: notif.metadata || {},
          createdAt: notif.createdAt,
        })),
        systemConfigs: systemConfigs ? [{
          id: systemConfigs.id,
          allowNewRegistrations: systemConfigs.allowNewRegistrations,
          allowDonations: systemConfigs.allowDonations,
          createdAt: systemConfigs.createdAt,
          updatedAt: systemConfigs.updatedAt,
        }] : [],
      },
    };

    const backupId = `backup_${Date.now()}`;
    const fileName = `pill-connect-backup-${new Date().toISOString().split('T')[0]}-${Date.now()}.json`;
    
    const jsonData = JSON.stringify(backupData, null, 2);
    const sizeInBytes = new Blob([jsonData]).size;
    const sizeInMB = (sizeInBytes / (1024 * 1024)).toFixed(2);

    console.log(`Backup created successfully: ${fileName} (${sizeInMB} MB)`);

    return {
      success: true,
      message: 'Backup created successfully',
      backupId,
      fileName,
      size: `${sizeInMB} MB`,
      data: jsonData,
      downloadUrl: `data:application/json;charset=utf-8,${encodeURIComponent(jsonData)}`,
      timestamp: new Date().toISOString(),
      summary: backupData.metadata.totalRecords,
    };

  } catch (error: any) {
    console.error('Backup creation failed:', error);
    return {
      success: false,
      message: `Backup failed: ${error.message}`,
      timestamp: new Date().toISOString(),
    };
  }
}

  async restoreBackup(backupData: any) {
  console.log('Restoring system from backup...');
  
  try {
    if (!backupData || !backupData.data || !backupData.metadata) {
      throw new Error('Invalid backup data format');
    }

    const { metadata, data } = backupData;
    
    console.log(`Restoring backup from: ${metadata.backupDate}`);
    console.log(`Contains: ${JSON.stringify(metadata.totalRecords)}`);

    const results = {
      users: { restored: 0, skipped: 0, errors: [] as string[] },
      pharmacies: { restored: 0, skipped: 0, errors: [] as string[] },
      userMedications: { restored: 0, skipped: 0, errors: [] as string[] },
      pharmacyMedications: { restored: 0, skipped: 0, errors: [] as string[] },
      donationRequests: { restored: 0, skipped: 0, errors: [] as string[] },
      notifications: { restored: 0, skipped: 0, errors: [] as string[] },
      systemConfigs: { restored: 0, skipped: 0, errors: [] as string[] },
    };

    for (const userData of data.users) {
      try {
        const existingUser = await this.userRepository.findOne({
          where: { email: userData.email }
        });

        if (!existingUser) {
          const user = this.userRepository.create({
            ...userData,
            createdAt: userData.createdAt ? new Date(userData.createdAt) : new Date(),
            resetOtpExpiry: userData.resetOtpExpiry ? new Date(userData.resetOtpExpiry) : null,
            refreshTokenExpiry: userData.refreshTokenExpiry ? new Date(userData.refreshTokenExpiry) : null,
          });
          await this.userRepository.save(user);
          results.users.restored++;
        } else {
          results.users.skipped++;
        }
      } catch (error: any) {
        results.users.errors.push(`User ${userData.email}: ${error.message}`);
      }
    }

    for (const pharmacyData of data.pharmacies) {
      try {
        const existingPharmacy = await this.pharmacyRepository.findOne({
          where: { email: pharmacyData.email }
        });

        if (!existingPharmacy) {
          const pharmacy = this.pharmacyRepository.create({
            ...pharmacyData,
            createdAt: pharmacyData.createdAt ? new Date(pharmacyData.createdAt) : new Date(),
            resetOtpExpiry: pharmacyData.resetOtpExpiry ? new Date(pharmacyData.resetOtpExpiry) : null,
            refreshTokenExpiry: pharmacyData.refreshTokenExpiry ? new Date(pharmacyData.refreshTokenExpiry) : null,
          });
          await this.pharmacyRepository.save(pharmacy);
          results.pharmacies.restored++;
        } else {
          results.pharmacies.skipped++;
        }
      } catch (error: any) {
        results.pharmacies.errors.push(`Pharmacy ${pharmacyData.email}: ${error.message}`);
      }
    }

    for (const medData of data.userMedications) {
      try {
        const user = await this.userRepository.findOne({
          where: { id: medData.userId }
        });

        if (user) {
          const medication = this.userMedicationRepository.create({
            ...medData,
            user: user,
            createdAt: medData.createdAt ? new Date(medData.createdAt) : new Date(),
          });
          await this.userMedicationRepository.save(medication);
          results.userMedications.restored++;
        } else {
          results.userMedications.errors.push(`Medication ${medData.name}: User ${medData.userId} not found`);
        }
      } catch (error: any) {
        results.userMedications.errors.push(`Medication ${medData.name}: ${error.message}`);
      }
    }

    for (const medData of data.pharmacyMedications) {
      try {
        const pharmacy = await this.pharmacyRepository.findOne({
          where: { id: medData.pharmacyId }
        });

        if (pharmacy) {
          const medication = this.pharmacyMedicationRepository.create({
            ...medData,
            pharmacy: pharmacy,
            createdAt: medData.createdAt ? new Date(medData.createdAt) : new Date(),
          });
          await this.pharmacyMedicationRepository.save(medication);
          results.pharmacyMedications.restored++;
        } else {
          results.pharmacyMedications.errors.push(`Medication ${medData.name}: Pharmacy ${medData.pharmacyId} not found`);
        }
      } catch (error: any) {
        results.pharmacyMedications.errors.push(`Medication ${medData.name}: ${error.message}`);
      }
    }

    for (const reqData of data.donationRequests) {
      try {
        const [user, pharmacy, userMedication] = await Promise.all([
          this.userRepository.findOne({ where: { id: reqData.userId } }),
          this.pharmacyRepository.findOne({ where: { id: reqData.pharmacyId } }),
          this.userMedicationRepository.findOne({ where: { id: reqData.userMedicationId } }),
        ]);

        if (user && pharmacy && userMedication) {
          const donationRequest = this.donationRequestRepository.create({
            ...reqData,
            user: user,
            pharmacy: pharmacy,
            userMedication: userMedication,
            createdAt: reqData.createdAt ? new Date(reqData.createdAt) : new Date(),
            updatedAt: reqData.updatedAt ? new Date(reqData.updatedAt) : new Date(),
          });
          await this.donationRequestRepository.save(donationRequest);
          results.donationRequests.restored++;
        } else {
          const missing: string[] = [];
          
          if (!user) missing.push(`User ${reqData.userId}`);
          if (!pharmacy) missing.push(`Pharmacy ${reqData.pharmacyId}`);
          if (!userMedication) missing.push(`Medication ${reqData.userMedicationId}`);
          
          results.donationRequests.errors.push(`Donation ${reqData.id}: Missing ${missing.join(', ')}`);
        }
      } catch (error: any) {
        results.donationRequests.errors.push(`Donation ${reqData.id}: ${error.message}`);
      }
    }

    for (const notifData of data.notifications) {
      try {
        let user: User | null = null;
        let pharmacy: Pharmacy | null = null;

        if (notifData.userId) {
          user = await this.userRepository.findOne({ where: { id: notifData.userId } });
        }
        if (notifData.pharmacyId) {
          pharmacy = await this.pharmacyRepository.findOne({ where: { id: notifData.pharmacyId } });
        }

        const notification = this.notificationRepository.create({
          ...notifData,
          user: user || undefined,
          pharmacy: pharmacy || undefined,
          metadata: notifData.metadata || {},
          createdAt: notifData.createdAt ? new Date(notifData.createdAt) : new Date(),
        });
        await this.notificationRepository.save(notification);
        results.notifications.restored++;
      } catch (error: any) {
        results.notifications.errors.push(`Notification ${notifData.id}: ${error.message}`);
      }
    }

    if (data.systemConfigs && data.systemConfigs.length > 0) {
      try {
        const configData = data.systemConfigs[0];
        
        const existingConfigs = await this.systemConfigService.getAllConfigs();
        for (const config of existingConfigs) {
          await this.systemConfigService.deleteConfig(config.id);
        }
        
        const config = await this.systemConfigService.create({
          allowNewRegistrations: configData.allowNewRegistrations,
          allowDonations: configData.allowDonations,
        });
        
        results.systemConfigs.restored++;
      } catch (error: any) {
        results.systemConfigs.errors.push(`System Config: ${error.message}`);
      }
    }

    const totalRestored = Object.values(results).reduce((sum: number, r: any) => sum + r.restored, 0);
    const totalSkipped = Object.values(results).reduce((sum: number, r: any) => sum + r.skipped, 0);
    const totalErrors = Object.values(results).reduce((sum: number, r: any) => sum + r.errors.length, 0);

    console.log(`Restore completed: ${totalRestored} restored, ${totalSkipped} skipped, ${totalErrors} errors`);

    return {
      success: true,
      message: `System restore completed successfully`,
      restoredAt: new Date().toISOString(),
      backupUsed: metadata.backupDate,
      summary: {
        totalRestored,
        totalSkipped,
        totalErrors,
        details: results,
      },
    };

  } catch (error: any) {
    console.error('Restore failed:', error);
    return {
      success: false,
      message: `Restore failed: ${error.message}`,
      restoredAt: new Date().toISOString(),
    };
  }
}

  async getBackupList() {
    return {
      backups: [
        {
          id: 'backup_1',
          name: 'pill-connect-backup-2024-01-15-123456.json',
          date: new Date(Date.now() - 172800000).toISOString(),
          size: '45.2 MB',
          records: {
            users: 150,
            pharmacies: 25,
            medications: 300,
            donations: 180,
          },
        },
        {
          id: 'backup_2',
          name: 'pill-connect-backup-2024-01-10-987654.json',
          date: new Date(Date.now() - 604800000).toISOString(),
          size: '38.7 MB',
          records: {
            users: 120,
            pharmacies: 20,
            medications: 250,
            donations: 150,
          },
        },
      ],
      total: 2,
      lastBackup: new Date(Date.now() - 172800000).toISOString(),
    };
  }
}