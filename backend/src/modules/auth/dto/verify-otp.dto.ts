import { IsEmail, IsIn, Matches, IsString } from 'class-validator';

export class VerifyOtpDto {
  @IsEmail()
  email: string;

  @IsIn(['user', 'pharmacy'])
  role: 'user' | 'pharmacy';

  @Matches(/^[0-9]{6}$/, { message: 'OTP must be 6 digits' })
  otp: string;

  @IsString()
  newPassword: string;
}
