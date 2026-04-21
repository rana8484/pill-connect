import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { UserMedicationsService } from '../user-medications/user-medications.service';

@Injectable()
export class SchedulerService {
  private readonly logger = new Logger(SchedulerService.name);

  constructor(
    private userMedicationsService: UserMedicationsService,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleExpiredMedications() {
    this.logger.log('Checking for expired medications...');
    
    try {
      await this.userMedicationsService.checkAndHandleExpiredMedications();
      this.logger.log('Expired medication check completed');
    } catch (error) {
      this.logger.error('Error checking expired medications:', error);
    }
  }
}