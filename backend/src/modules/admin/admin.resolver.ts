import { Resolver, Query, Mutation, Args, Int, Float } from "@nestjs/graphql";
import { BadRequestException, UseGuards, UsePipes, ValidationPipe } from "@nestjs/common";
import { AdminService } from "./admin.service";
import {
  DashboardStats,
  DailyDonationData,
  TopMedication,
  PharmacyPerformance,
  SystemActivity
} from "./types/admin.type";
import { CreateUserAdminDto } from "./dto/create-user-admin.dto";
import { UpdateUserAdminDto } from "./dto/update-user-admin.dto";
import { AdminUser } from "./types/admin.user.type";
import { Pharmacy } from "./types/admin.pharmacy.type";
import { 
  AdminMedication,
  MedicationFilterInput,
  DeleteMedicationInput,
  UserMedication,
  PharmacyMedication,
  MedicationStatistics,
} from "./types/admin.medications.type";
import { DonationRequest, DonationStatus} from "../donation-requests/donation-request.entity";
import {DonationRequestWithInfo } from "./types/admin.donation.type";
import { JwtAuthGuard } from "../auth/jwt/jwt-auth.guard";

@Resolver()
@UseGuards(JwtAuthGuard)
@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
export class AdminResolver {
  constructor(private readonly adminService: AdminService) {}

  @Query(() => [AdminUser], { name: "adminGetUsers" })
  async adminGetUsers() {
    return this.adminService.getAllUsers();
  }

  @Mutation(() => AdminUser, { name: "adminCreateUser" })
  async adminCreateUser(
    @Args("fullName") fullName: string,
    @Args("email") email: string,
    @Args("password") password: string,
    @Args("role") role: string,
    @Args("phone") phone: string,
    @Args("dateOfBirth", { nullable: true }) dateOfBirth?: string
  ) {
    const createDto: CreateUserAdminDto = {
      fullName,
      email,
      password,
      role,
      phone,
      dateOfBirth,
    };
    
    return await this.adminService.createUser(createDto);
  }

  @Mutation(() => AdminUser, { name: "adminUpdateUser" })
  async adminUpdateUser(
    @Args("id", { type: () => Int }) id: number,
    @Args("fullName", { nullable: true }) fullName?: string,
    @Args("email", { nullable: true }) email?: string,
    @Args("phone", { nullable: true }) phone?: string,
    @Args("dateOfBirth", { nullable: true }) dateOfBirth?: string,
    @Args("currentPassword", { nullable: true }) currentPassword?: string,
    @Args("newPassword", { nullable: true }) newPassword?: string
  ) {
    const updateDto: UpdateUserAdminDto = {
      fullName,
      email,
      phone,
      dateOfBirth,
      currentPassword,
      newPassword,
    };
    
    const updatedUser = await this.adminService.updateUser(id, updateDto);
    
    return {
      ...updatedUser,
      role: updatedUser.role || 'user'
    };
  }

  @Mutation(() => Boolean, { name: "adminDeleteUser" })
  async adminDeleteUser(@Args("id", { type: () => Int }) id: number) {
    await this.adminService.deleteUser(id);
    return true;
  }

  @Query(() => [Pharmacy], { name: "adminGetPharmacies" })
  async adminGetPharmacies() {
    return this.adminService.getAllPharmacies();
  }

  @Mutation(() => Pharmacy)
  async adminCreatePharmacy(
    @Args('name') name: string,
    @Args('email') email: string,
    @Args('password') password: string,
    @Args('phone') phone: string,
    @Args('latitude', { type: () => Float }) latitude: number,
    @Args('longitude', { type: () => Float }) longitude: number,
  ) {
    return this.adminService.createPharmacy({
      name,
      email,
      password,
      phone,
      latitude,
      longitude,
    });
  }

@Mutation(() => Pharmacy)
async adminUpdatePharmacy(
  @Args('id', { type: () => Int }) id: number,
  @Args('name', { nullable: true }) name?: string,
  @Args('email', { nullable: true }) email?: string,
  @Args('phone', { nullable: true }) phone?: string,
  @Args('latitude', { type: () => Float, nullable: true }) latitude?: number,
  @Args('longitude', { type: () => Float, nullable: true }) longitude?: number,
  @Args('currentPassword', { nullable: true }) currentPassword?: string,
  @Args('newPassword', { nullable: true }) newPassword?: string,
) {
  const updatedPharmacy = await this.adminService.updatePharmacy(id, {
    name,
    email,
    phone,
    latitude,
    longitude,
    currentPassword,
    newPassword,
  });

  return {
    id: updatedPharmacy.id,
    name: updatedPharmacy.name || '',
    email: updatedPharmacy.email || '',
    phone: updatedPharmacy.phone || '',
    latitude: updatedPharmacy.latitude,
    longitude: updatedPharmacy.longitude,
    createdAt: updatedPharmacy.createdAt,
  };
}

  @Mutation(() => Boolean)
  async adminDeletePharmacy(@Args('id', { type: () => Int }) id: number) {
    return this.adminService.deletePharmacy(id);
  }

  @Query(() => DashboardStats, { name: "adminDashboardStats" })
  async adminDashboardStats() {
    return this.adminService.getDashboardStats();
  }

  @Query(() => [DailyDonationData], { name: "adminDailyDonations" })
  async adminDailyDonations(
    @Args('days', { type: () => Int, defaultValue: 7 }) days: number
  ) {
    return this.adminService.getDailyDonations(days);
  }

  @Query(() => [TopMedication], { name: "adminTopMedications" })
  async adminTopMedications(
    @Args('limit', { type: () => Int, defaultValue: 5 }) limit: number
  ) {
    return this.adminService.getTopMedications(limit);
  }

  @Query(() => [PharmacyPerformance], { name: "adminPharmacyPerformance" })
  async adminPharmacyPerformance() {
    return this.adminService.getPharmacyPerformance();
  }

  @Query(() => [SystemActivity], { name: "adminSystemActivity" })
  async adminSystemActivity(
    @Args('days', { type: () => Int, defaultValue: 30 }) days: number
  ) {
    return this.adminService.getSystemActivity(days);
  }

  @Query(() => [AdminMedication], { name: "adminGetAllMedications" })
  async adminGetAllMedications(
    @Args('filter', { 
      type: () => MedicationFilterInput, 
      nullable: true,
      defaultValue: null
    }) 
    filter?: MedicationFilterInput
  ) {
    return this.adminService.getAllMedications(filter?.search);
  }

  @Query(() => [UserMedication], { name: "adminGetUserMedications" })
  async adminGetUserMedications(
    @Args('userId', { type: () => Int, nullable: true }) 
    userId?: number
  ) {
    return this.adminService.getUserMedications(userId);
  }

  @Query(() => [PharmacyMedication], { name: "adminGetPharmacyMedications" })
  async adminGetPharmacyMedications(
    @Args('pharmacyId', { type: () => Int, nullable: true }) 
    pharmacyId?: number
  ) {
    return this.adminService.getPharmacyMedications(pharmacyId);
  }

  @Query(() => MedicationStatistics, { name: "adminGetMedicationStatistics" })
  async adminGetMedicationStatistics() {
    return this.adminService.getMedicationStatistics();
  }

  @Mutation(() => Boolean, { name: "adminDeleteMedication" })
  async adminDeleteMedication(
    @Args('input') input: DeleteMedicationInput
  ) {
    return this.adminService.deleteMedication(
      input.id,
      input.source,
      input.reason
    );
  }

  @Mutation(() => Boolean, { name: "adminBatchDeleteMedications" })
  async adminBatchDeleteMedications(
    @Args('ids', { type: () => [Int] }) ids: number[],
    @Args('source') source: 'user' | 'pharmacy',
    @Args('reason', { nullable: true }) reason?: string
  ) {
    const results = await Promise.all(
      ids.map(id => this.adminService.deleteMedication(id, source, reason))
    );
    return results.every(result => result === true);
  }

  @Query(() => [DonationRequestWithInfo], { name: "adminGetAllDonationRequests" })
  async adminGetAllDonationRequests(
    @Args('status', { type: () => String, nullable: true }) status?: DonationStatus,
    @Args('userId', { type: () => Int, nullable: true }) userId?: number,
    @Args('pharmacyId', { type: () => Int, nullable: true }) pharmacyId?: number,
    @Args('startDate', { nullable: true }) startDate?: string,
    @Args('endDate', { nullable: true }) endDate?: string,
    @Args('limit', { type: () => Int, defaultValue: 50 }) limit?: number,
    @Args('offset', { type: () => Int, defaultValue: 0 }) offset?: number,
  ) {
    console.log("AdminResolver: adminGetAllDonationRequests called");
    
    try {
      const requests = await this.adminService.getAllDonationRequests({
        status,
        userId,
        pharmacyId,
        startDate,
        endDate,
        limit,
        offset,
      });
      
      console.log(`AdminResolver: Returning ${requests.length} donation requests`);
      return requests;
    } catch (error) {
      console.error("AdminResolver error:", error);
      throw error;
    }
  }

  @Query(() => String, { name: "adminGetDonationRequestStats" })
  async adminGetDonationRequestStats(
    @Args('days', { type: () => Int, defaultValue: 30 }) days?: number,
  ) {
    const stats = await this.adminService.getDonationRequestStats(days);
    return JSON.stringify(stats);
  }

  @Query(() => String, { name: "adminGetDonationFlowAnalytics" })
  async adminGetDonationFlowAnalytics(
    @Args('period', { type: () => String, defaultValue: 'month' }) period: string,
  ) {
    const analytics = await this.adminService.getDonationFlowAnalytics(period);
    return JSON.stringify(analytics);
  }

  @Query(() => String, { name: "adminGetDonationConversionMetrics" })
  async adminGetDonationConversionMetrics(
    @Args('days', { type: () => Int, defaultValue: 30 }) days: number,
  ) {
    const analytics = await this.adminService.getDonationFlowAnalytics('month');
    
    const totalStarted = analytics.totalRequests;
    const totalCompleted = analytics.receivedRequests + analytics.cancelledRequests;
    const totalSuccessful = analytics.receivedRequests;
    
    const completionRate = totalStarted > 0 ? (totalCompleted / totalStarted) * 100 : 0;
    const successRate = totalCompleted > 0 ? (totalSuccessful / totalCompleted) * 100 : 0;
    
    const avgTimeToAccept = analytics.averageProcessingTime * 0.4;
    const avgTimeToComplete = analytics.averageProcessingTime * 0.6;
    
    const result = {
      funnelMetrics: {
        started: totalStarted,
        accepted: analytics.acceptedRequests,
        completed: totalCompleted,
        successful: totalSuccessful,
        droppedAtPending: analytics.pendingRequests,
        droppedAtAccepted: analytics.acceptedRequests - totalCompleted,
      },
      rateMetrics: {
        acceptanceRate: analytics.totalRequests > 0 
          ? (analytics.acceptedRequests / analytics.totalRequests) * 100 
          : 0,
        completionRate,
        successRate,
        overallConversionRate: analytics.conversionRate,
      },
      timeMetrics: {
        avgTimeToAccept: parseFloat(avgTimeToAccept.toFixed(2)),
        avgTimeToComplete: parseFloat(avgTimeToComplete.toFixed(2)),
        avgTotalProcessingTime: analytics.averageProcessingTime,
      },
      topPerformers: {
        topPharmacy: analytics.topPharmacyByRequests,
        topUser: analytics.topUserByDonations,
      },
    };
    
    return JSON.stringify(result);
  }

  @Mutation(() => Boolean, { name: "adminUpdateDonationRequestStatus" })
  async adminUpdateDonationRequestStatus(
    @Args('id', { type: () => Int }) id: number,
    @Args('status', { type: () => DonationStatus }) status: DonationStatus,
    @Args('adminNotes', { nullable: true }) adminNotes?: string,
    @Args('forceUpdate', { type: () => Boolean, defaultValue: false }) forceUpdate?: boolean
  ): Promise<boolean> {
    console.log(`AdminResolver: Updating donation ${id} to status: ${status}`);
    console.log(`Status type: ${typeof status}, value: ${status}`);
    
    try {
      const result = await this.adminService.updateDonationRequestStatus(
        id,
        status,
        adminNotes,
        forceUpdate
      );
      
      return result.success === true;
      
    } catch (error) {
      console.error("AdminResolver error:", error);
      throw error;
    }
  }

  @Mutation(() => String, { name: "adminSendAnnouncementNotification" })
async adminSendAnnouncementNotification(
  @Args('title') title: string,
  @Args('message') message: string,
  @Args('priority') priority: string,
  @Args('target', { 
    type: () => String, 
  }) target: string,
) {
  const validTargets: ('all' | 'users' | 'pharmacies' | 'admins')[] = ['all', 'users', 'pharmacies', 'admins'];
  
  if (!validTargets.includes(target as any)) {
    throw new BadRequestException('Invalid target value');
  }
  
  const result = await this.adminService.sendAnnouncementNotification({
    title,
    message,
    priority,
    target: target as 'all' | 'users' | 'pharmacies' | 'admins',
  });
  
  return JSON.stringify(result);
}

  @Mutation(() => String, { name: "adminSendEmailBroadcast" })
  async adminSendEmailBroadcast(
    @Args('subject') subject: string,
    @Args('body') body: string,
    @Args('recipientType') recipientType: string,
  ) {
    const validRecipientTypes = ['all', 'users', 'pharmacies', 'admins'];
    if (!validRecipientTypes.includes(recipientType)) {
      throw new BadRequestException('Invalid recipient type');
    }
    
    const result = await this.adminService.sendEmailBroadcast({
      subject,
      body,
      recipientType: recipientType as 'all' | 'users' | 'pharmacies' | 'admins',
    });
    
    return JSON.stringify(result);
  }

  @Query(() => String, { name: "adminGetSystemConfig" })
  async adminGetSystemConfig() {
    const config = await this.adminService.getSystemConfig();
    return JSON.stringify(config);
  }

  @Mutation(() => String, { name: "adminUpdateSystemConfig" })
  async adminUpdateSystemConfig(
    @Args('config', { type: () => String }) configString: string
  ) {
    const config = JSON.parse(configString);
    const result = await this.adminService.updateSystemConfig(config);
    return JSON.stringify(result);
  }

  @Mutation(() => String, { name: "adminCreateBackup" })
  async adminCreateBackup() {
    console.log('Creating system backup...');
    const result = await this.adminService.createBackup();
    return JSON.stringify(result);
  }

  @Mutation(() => String, { name: "adminRestoreBackup" })
  async adminRestoreBackup(
    @Args('backupData', { type: () => String }) backupDataString: string
  ) {
    console.log('Restoring from backup...');
    const backupData = JSON.parse(backupDataString);
    const result = await this.adminService.restoreBackup(backupData);
    return JSON.stringify(result);
  }

  @Query(() => String, { name: "adminGetBackupList" })
  async adminGetBackupList() {
    const backups = await this.adminService.getBackupList();
    return JSON.stringify(backups);
  }

}