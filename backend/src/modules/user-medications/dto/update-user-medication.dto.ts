import { PartialType } from '@nestjs/mapped-types';
import { CreateUserMedicationDto } from './create-user-medication.dto';

export class UpdateUserMedicationDto extends PartialType(CreateUserMedicationDto) {}
