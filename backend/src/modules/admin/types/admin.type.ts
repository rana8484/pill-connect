import { ObjectType, Field, Int, InputType } from '@nestjs/graphql';
import { GraphQLISODateTime } from '@nestjs/graphql';

@ObjectType()
export class DashboardStats {
  @Field(() => Int)
  totalUsers: number;

  @Field(() => Int)
  totalPharmacies: number;

  @Field(() => Int)
  dailyDonations: number;

  @Field(() => Int)
  pendingRequests: number;

}

@ObjectType()
export class DailyDonationData {
  @Field(() => GraphQLISODateTime)
  date: Date;

  @Field(() => Int)
  received: number;

  @Field(() => Int)
  pending: number;

  @Field(() => Int)
  accepted: number;

  @Field(() => Int)
  rejected: number;

  @Field(() => Int)
  cancelled: number;
}


@ObjectType()
export class TopMedication {
  @Field()
  name: string;

  @Field(() => Int)
  donationCount: number;

  @Field(() => Int)
  totalQuantity: number;
}

@ObjectType()
export class PharmacyPerformance {
  @Field(() => Int)
  id: number;

  @Field()
  name: string;

  @Field(() => Int)
  totalDonationRequests: number;

  @Field(() => Int)
  acceptedRequests: number;

  @Field(() => Int)
  receivedRequests: number;

  @Field(() => Int)
  rejectedRequests: number;

  @Field(() => Int)
  pendingRequests: number;

  @Field(() => Int)
  cancelledRequests: number;

  @Field(() => Int)
  acceptedPercentage: number;

  @Field(() => Int)
  receivedPercentage: number;

  @Field(() => Int)
  rejectedPercentage: number;

  @Field(() => Int)
  dispensedMedications: number;

  @Field(() => Int)
  dispensedPercentage: number;
}

@ObjectType()
export class SystemActivity {
  @Field(() => GraphQLISODateTime)
  day: Date;

  @Field(() => Int)
  userRegistrations: number;

  @Field(() => Int)
  pharmacyRegistrations: number;

  @Field(() => Int)
  donations: number;
}

@InputType()
export class DateRangeInput {
  @Field(() => GraphQLISODateTime, { nullable: true })
  startDate?: Date;

  @Field(() => GraphQLISODateTime, { nullable: true })
  endDate?: Date;
}

@InputType()
export class DashboardFilterInput {
  @Field(() => DateRangeInput, { nullable: true })
  dateRange?: DateRangeInput;

  @Field(() => Int, { nullable: true })
  limit?: number;
}