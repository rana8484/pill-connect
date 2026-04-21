import { ObjectType, Field, Int, registerEnumType } from '@nestjs/graphql';
import { DonationStatus } from 'src/modules/donation-requests/donation-request.entity';

registerEnumType(DonationStatus, {
  name: 'DonationStatus',
});

@ObjectType()
export class DonationRequestWithInfo {
  @Field(() => Int)
  id: number;

  @Field(() => DonationStatus)
  status: DonationStatus;

  @Field(() => String, { nullable: true })
  createdAt?: string;

  @Field(() => String, { nullable: true })
  userName?: string;

  @Field(() => String, { nullable: true })
  userEmail?: string;

  @Field(() => String, { nullable: true })
  pharmacyName?: string;

  @Field(() => String, { nullable: true })
  pharmacyEmail?: string;

  @Field(() => String, { nullable: true })
  medicationName?: string;

  @Field(() => String, { nullable: true })
  medicationType?: string;

  @Field(() => String, { nullable: true })
  medicationDose?: string;

  @Field(() => Int, { nullable: true })
  medicationQuantity?: number;

  @Field(() => String, { nullable: true })
  medicationExpiryDate?: string;

  @Field(() => String, { nullable: true })
  medicationStatus?: string;
}

