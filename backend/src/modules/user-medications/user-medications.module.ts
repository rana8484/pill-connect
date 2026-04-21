import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserMedicationsService } from './user-medications.service';
import { UserMedicationsController } from './user-medications.controller';
import { UserMedication } from './user-medication.entity';
import { User } from '../users/user.entity';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [TypeOrmModule.forFeature([UserMedication, User]),
 NotificationsModule,
],
  providers: [UserMedicationsService],
  controllers: [UserMedicationsController],
  exports: [UserMedicationsService],
})
export class UserMedicationsModule {}
