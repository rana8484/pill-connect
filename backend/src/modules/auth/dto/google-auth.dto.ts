import { IsNotEmpty, IsString, IsEnum } from 'class-validator';

export class GoogleAuthDto {
  @IsNotEmpty()
  @IsString()
  token: string;

  @IsNotEmpty()
  @IsEnum(['user', 'pharmacy', 'admin'])
  role: 'user' | 'pharmacy' | 'admin';
}