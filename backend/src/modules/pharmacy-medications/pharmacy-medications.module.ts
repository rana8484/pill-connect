import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PharmacyMedicationsService } from './pharmacy-medications.service';
import { PharmacyMedicationsController } from './pharmacy-medications.controller';
import { PharmacyMedication } from './pharmacy-medication.entity';
import { Pharmacy } from '../pharmacies/pharmacy.entity';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [TypeOrmModule.forFeature([PharmacyMedication, Pharmacy]),
 NotificationsModule,
],
  providers: [PharmacyMedicationsService],
  controllers: [PharmacyMedicationsController],
  exports: [PharmacyMedicationsService],
})
export class PharmacyMedicationsModule {}
