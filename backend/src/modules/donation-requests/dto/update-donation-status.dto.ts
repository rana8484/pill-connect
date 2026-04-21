import { IsEnum, IsNotEmpty } from 'class-validator';
import { DonationStatus } from '../donation-request.entity';

export class UpdateDonationStatusDto {
  @IsEnum(DonationStatus, { message: 'Status must be one of: pending, accepted, rejected, received, or cancelled' })
  @IsNotEmpty()
  status: DonationStatus;
}
