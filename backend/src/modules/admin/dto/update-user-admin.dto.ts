import { PartialType } from '@nestjs/mapped-types';
import { CreateUserAdminDto } from './create-user-admin.dto';
import { IsOptional, IsString, Matches, MinLength, IsEmail, IsEnum } from 'class-validator';
import { InputType, Field } from '@nestjs/graphql';
import { UpdateUserDto } from '../../users/dto/update-user.dto';

@InputType()
export class UpdateUserAdminDto extends PartialType(CreateUserAdminDto) {
  @Field({ nullable: true })
  @IsOptional()
  @Matches(/^\+?[0-9]{8,15}$/, { message: 'Please enter a valid phone number (8-15 digits)' })
  phone?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @MinLength(8)
  currentPassword?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~])[A-Za-z\d!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~]{8,32}$/,
    {
      message:
        'New password must be 8–32 characters long and include uppercase, lowercase, number, and special character',
    },
  )
  newPassword?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsEmail()
  email?: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsString()
  fullName?: string;
}