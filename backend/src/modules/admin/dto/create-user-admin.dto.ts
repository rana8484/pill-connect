import { IsEmail, IsNotEmpty, IsOptional, IsString, IsDateString, Matches, IsEnum } from 'class-validator';
import { InputType, Field } from '@nestjs/graphql';

@InputType()
export class CreateUserAdminDto {
  @Field()
  @IsNotEmpty()
  @IsString()
  fullName: string;

  @Field()
  @IsEmail()
  email: string;

  @Field()
  @IsNotEmpty()
  @IsString()
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~])[A-Za-z\d!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~]{8,32}$/,
    {
      message:
        'Password must be 8–32 characters long and include uppercase, lowercase, number, and special character',
    },
  )
  password: string;

  @Field()
  @IsEnum(['user', 'admin'], { message: 'Role must be either "user" or "admin"' })
  role: string;

  @Field()
  @IsNotEmpty()
  @Matches(/^\+?[0-9]{8,15}$/, { message: 'Please enter a valid phone number (8-15 digits)' })
  phone: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;
}