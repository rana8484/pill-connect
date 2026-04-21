import { IsEnum, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';
import { DonationStatus } from '../donation-request.entity';

export class CreateDonationRequestDto {
  @IsNumber()
  @IsNotEmpty()
  userId: number;

  @IsNumber()
  @IsNotEmpty()
  pharmacyId: number;

  @IsNumber()
  @IsNotEmpty()
  userMedicationId: number;

  @IsOptional()
  @IsEnum(DonationStatus)
  status?: DonationStatus;
}
