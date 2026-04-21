import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DonationRequest } from './donation-request.entity';
import { DonationRequestsService } from './donation-requests.service';
import { DonationRequestsController } from './donation-requests.controller';
import { User } from '../users/user.entity';
import { Pharmacy } from '../pharmacies/pharmacy.entity';
import { UserMedication } from '../user-medications/user-medication.entity';
import { AdminModule } from '../admin/admin.module';
import { SystemConfig } from '../admin/systemconfig/system-config.entity';
import { SystemConfigService } from '../admin/systemconfig/system-config.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      DonationRequest,
      User,
      Pharmacy,
      UserMedication,
      SystemConfig,
    ]),

    AdminModule,
  ],
  controllers: [DonationRequestsController],
  providers: [DonationRequestsService, SystemConfigService],
  exports: [DonationRequestsService],
})
export class DonationRequestsModule {}
