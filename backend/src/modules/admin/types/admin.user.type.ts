import { ObjectType, Field, Int, InputType, GraphQLISODateTime } from '@nestjs/graphql';

@ObjectType()
export class AdminUser {
  @Field(() => Int)
  id: number;

  @Field()
  fullName: string;

  @Field()
  email: string;

  @Field()
  phone: string;

  @Field(() => String)
  role: string;

  @Field({ nullable: true })
  dateOfBirth?: string;

  @Field(() => GraphQLISODateTime)
  createdAt: Date;

  @Field({ nullable: true }) 
  password?: string; 
}


@InputType()
export class UpdateUserInput {
  @Field({ nullable: true })
  fullName?: string;

  @Field({ nullable: true })
  email?: string;

  @Field({ nullable: true })
  phone?: string;

  @Field({ nullable: true })
  dateOfBirth?: string;

  @Field({ nullable: true })
  currentPassword?: string;

  @Field({ nullable: true })
  newPassword?: string;
}

