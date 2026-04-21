import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminResolver } from './admin.resolver';
import { AdminService } from './admin.service';
import { SystemConfig } from './systemconfig/system-config.entity';
import { SystemConfigService } from './systemconfig/system-config.service';
import { RegistrationGuard } from './guards/registration.guard';
import { RestRegistrationGuard } from './guards/rest-registration.guard';
import { User } from '../users/user.entity';
import { Pharmacy } from '../pharmacies/pharmacy.entity';
import { UserMedication } from '../user-medications/user-medication.entity';
import { PharmacyMedication } from '../pharmacy-medications/pharmacy-medication.entity';
import { DonationRequest } from '../donation-requests/donation-request.entity';
import { Notification } from '../notifications/notification.entity';
import { EmailService } from '../auth/email/email.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User, 
      Pharmacy, 
      UserMedication, 
      PharmacyMedication, 
      DonationRequest,
      Notification,
      SystemConfig,
    ]),
  ],
  providers: [
    AdminResolver, 
    AdminService,
    EmailService,
    SystemConfigService,
    RegistrationGuard,
    RestRegistrationGuard,
  ],
  exports: [
    SystemConfigService, 
    RestRegistrationGuard,
  ],
})
export class AdminModule {}

