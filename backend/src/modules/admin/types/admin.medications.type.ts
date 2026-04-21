import { ObjectType, Field, Int, InputType, registerEnumType } from '@nestjs/graphql';
import { AdminUser } from './admin.user.type';
import { Pharmacy } from './admin.pharmacy.type';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export enum UserMedicationStatus {
  ACTIVE = 'active',
  AVAILABLE_FOR_DONATION = 'available_for_donation',
  DONATED = 'donated',
  EXPIRED = 'expired'
}

export enum PharmacyMedicationStatus {
  AVAILABLE = 'available',
  DISPENSED = 'dispensed',
  EXPIRED = 'expired'
}

registerEnumType(UserMedicationStatus, {
  name: 'UserMedicationStatus',
});

registerEnumType(PharmacyMedicationStatus, {
  name: 'PharmacyMedicationStatus',
});

@ObjectType()
export class UserMedication {
  @Field(() => Int)
  id: number;

  @Field()
  name: string;

  @Field()
  type: string;

  @Field()
  dose: string;

  @Field()
  expiryDate: string;

  @Field(() => Int)
  quantity: number;

  @Field(() => UserMedicationStatus)
  status: UserMedicationStatus;

  @Field(() => AdminUser, { nullable: true })
  user?: AdminUser;

  @Field(() => Int)
  userId: number;

  @Field()
  createdAt: Date;

  @Field(() => Boolean)
  isExpired: boolean;
}

@ObjectType()
export class PharmacyMedication {
  @Field(() => Int)
  id: number;

  @Field()
  name: string;

  @Field()
  type: string;

  @Field()
  dose: string;

  @Field()
  expiryDate: string;

  @Field(() => Int)
  quantity: number;

  @Field(() => PharmacyMedicationStatus)
  status: PharmacyMedicationStatus;

  @Field(() => Pharmacy, { nullable: true })
  pharmacy?: Pharmacy;

  @Field(() => Int)
  pharmacyId: number;

  @Field()
  createdAt: Date;

  @Field(() => Boolean)
  isExpired: boolean;
}


@ObjectType()
export class AdminMedication {
  @Field(() => Int)
  id: number;

  @Field()
  name: string;

  @Field()
  type: string;

  @Field()
  dose: string;

  @Field()
  expiryDate: string;

  @Field(() => Int)
  quantity: number;

  @Field(() => String)
  status: string;

  @Field(() => String)
  source: 'user' | 'pharmacy';

  @Field(() => AdminUser, { nullable: true })
  user?: AdminUser;

  @Field(() => Pharmacy, { nullable: true })
  pharmacy?: Pharmacy;

  @Field(() => Int, { nullable: true })
  userId?: number;

  @Field(() => Int, { nullable: true })
  pharmacyId?: number;

  @Field()
  createdAt: Date;

  @Field(() => Boolean)
  isExpired: boolean;

  @Field(() => Boolean)
  isDuplicate: boolean;

  @Field(() => Int)
  duplicateCount: number;
}

@InputType()
export class MedicationFilterInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  search?: string;
}

@InputType()
export class DeleteMedicationInput {
  @Field(() => Int)
  id: number;

  @Field(() => String)
  source: 'user' | 'pharmacy';

  @Field({ nullable: true })
  reason?: string;
}

@ObjectType()
export class TopMedicationStat {
  @Field()
  name: string;

  @Field(() => Int)
  count: number;
}

@ObjectType()
export class MedicationStatistics {
  @Field(() => Int)
  totalMedications: number;

  @Field(() => Int)
  userMedications: number;

  @Field(() => Int)
  pharmacyMedications: number;

  @Field(() => Int)
  expiredMedications: number;

  @Field(() => Int)
  donatedMedications: number;

  @Field(() => Int)
  dispensedMedications: number;

  @Field(() => [TopMedicationStat])
  topMedications: TopMedicationStat[];
}