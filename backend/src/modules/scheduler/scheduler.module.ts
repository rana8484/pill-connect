import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { SchedulerService } from './scheduler.service';
import { UserMedicationsModule } from '../user-medications/user-medications.module';
import { PharmacyMedicationsModule } from '../pharmacy-medications/pharmacy-medications.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    UserMedicationsModule,
    PharmacyMedicationsModule,
  ],
  providers: [SchedulerService],
})
export class SchedulerModule {}