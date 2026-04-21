import { ObjectType, Field, Int, Float } from '@nestjs/graphql';

@ObjectType()
export class Pharmacy {
  @Field(() => Int)
  id: number;

  @Field()
  name: string;

  @Field()
  email: string;

  @Field()
  phone: string;

  @Field(() => Float)
  latitude: number;

  @Field(() => Float)
  longitude: number;

  @Field(() => Date, { nullable: true })
  createdAt?: Date;

  @Field({ nullable: true }) 
  password?: string; 
}

