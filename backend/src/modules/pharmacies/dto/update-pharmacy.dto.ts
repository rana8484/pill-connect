import { PartialType } from '@nestjs/mapped-types';
import { CreatePharmacyDto } from './create-pharmacy.dto';
import { IsNotEmpty, IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class UpdatePharmacyDto extends PartialType(CreatePharmacyDto) {

  @IsNotEmpty()
  @IsString()
  @Matches(/^\+?[0-9]{7,15}$/, {
    message: 'Phone number must contain only digits and optional +, 7-15 characters',
  })
  phone: string;

  @IsOptional()
  @IsString()
  currentPassword?: string;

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
}
