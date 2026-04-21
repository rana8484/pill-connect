import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassportModule } from '@nestjs/passport'; 
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './authController';
import { AuthService } from './authService';
import { User } from '../users/user.entity';
import { Pharmacy } from '../pharmacies/pharmacy.entity';
import { EmailService } from './email/email.service';
import { JwtStrategy } from './jwt/jwt.strategy';
import { JwtAuthGuard } from './jwt/jwt-auth.guard'; 
import { AdminModule } from '../admin/admin.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Pharmacy]),
    PassportModule.register({ defaultStrategy: 'jwt' }), 
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'your-fallback-secret-key-change-this',
        signOptions: {
          expiresIn: 900, 
        },
      }),
      inject: [ConfigService],
    }),
    
    AdminModule, 
  ],
  controllers: [AuthController],
  providers: [
    AuthService, 
    EmailService, 
    JwtStrategy, 
    JwtAuthGuard, 
  ],
  exports: [
    AuthService, 
    JwtModule, 
    JwtAuthGuard,
    PassportModule, 
  ],
})
export class AuthModule {}
