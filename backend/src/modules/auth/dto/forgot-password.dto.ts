import { IsEmail, IsIn } from 'class-validator';

export class ForgotPasswordDto {
  @IsEmail()
  email: string;

  @IsIn(['user', 'pharmacy'])
  role: 'user' | 'pharmacy';
}
