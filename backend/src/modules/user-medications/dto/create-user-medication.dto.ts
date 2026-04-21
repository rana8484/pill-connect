import { IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { MedicationStatus } from '../user-medication.entity';

export class CreateUserMedicationDto {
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
  @IsEnum(MedicationStatus)
  status?: MedicationStatus; 

  @IsNumber()
  userId: number;

  @IsNumber()
  quantity: number;
}
