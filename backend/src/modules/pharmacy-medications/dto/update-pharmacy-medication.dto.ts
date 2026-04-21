import { PartialType } from '@nestjs/mapped-types';
import { CreatePharmacyMedicationDto } from './create-pharmacy-medication.dto';

export class UpdatePharmacyMedicationDto extends PartialType(CreatePharmacyMedicationDto) {}
