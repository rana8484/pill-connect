import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { PharmacyMedicationStatus } from '../pharmacy-medication.entity';

export class CreatePharmacyMedicationDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  type: string;

  @IsNotEmpty()
  @IsString()
  dose: string;

  @IsDateString()
  expiryDate: string;

  @IsOptional()
  @IsEnum(PharmacyMedicationStatus)
  status?: PharmacyMedicationStatus; 

  @IsNumber()
  pharmacyId: number;

  @IsNumber()
  quantity: number;
}
