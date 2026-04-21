import { IsEmail, IsNotEmpty, IsOptional, IsString, IsDateString, IsPhoneNumber, Matches } from 'class-validator';

export class CreateUserDto {
  @IsNotEmpty()
  @IsString()
  fullName: string;

  @IsEmail()
  email: string;

  @IsOptional()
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

  @IsOptional()
  @IsString()
  role?: string; 

  @IsNotEmpty()
  @Matches(/^\+?[0-9]{8,15}$/, { message: 'Please enter a valid phone number' })
  phone: string;

  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;
}
