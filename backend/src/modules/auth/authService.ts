import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { randomInt } from 'crypto';
import { User } from '../users/user.entity';
import { Pharmacy } from '../pharmacies/pharmacy.entity';
import { EmailService } from './email/email.service';
import { OAuth2Client } from 'google-auth-library';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly googleClient: OAuth2Client;

  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Pharmacy) private pharmacyRepo: Repository<Pharmacy>,
    private readonly emailService: EmailService,
    private readonly jwtService: JwtService,

    private readonly configService: ConfigService,
  ) {
    this.googleClient = new OAuth2Client(
      configService.get('GOOGLE_CLIENT_ID'),
      configService.get('GOOGLE_CLIENT_SECRET')
    );
  }

  async signup(data: any): Promise<{ entity: User | Pharmacy; accessToken: string; refreshToken: string }> {
    const { role, ...rest } = data;
    
    let entity: User | Pharmacy;
    
    if (role === 'pharmacy') {
      const hashedPassword = rest.password 
        ? await bcrypt.hash(rest.password, 10)
        : undefined;
      
      const pharmacyData: Partial<Pharmacy> = {
        name: rest.name,
        email: rest.email,
        phone: rest.phone,
        latitude: rest.latitude,
        longitude: rest.longitude,
      };
      
      if (hashedPassword !== undefined) {
        pharmacyData.password = hashedPassword;
      }
      
      const createdEntity = this.pharmacyRepo.create(pharmacyData);
      entity = await this.pharmacyRepo.save(createdEntity as Pharmacy);
    } else {
      const hashedPassword = rest.password 
        ? await bcrypt.hash(rest.password, 10)
        : undefined;
      
      const userData: Partial<User> = {
        fullName: rest.fullName,
        email: rest.email,
        phone: rest.phone,
        dateOfBirth: rest.dateOfBirth,
        role: 'user',
      };
      
      if (hashedPassword !== undefined) {
        userData.password = hashedPassword;
      }
      
      const createdEntity = this.userRepo.create(userData);

      entity = await this.userRepo.save(createdEntity as User);
    }

    const tokens = await this.generateTokens(entity, role);
    await this.storeRefreshToken(entity, role, tokens.refreshToken);
    
    return {
      entity,
      ...tokens,
    };
  }

  async login(
    email: string,
    password: string,
    role: 'user' | 'pharmacy' | 'admin'
  ): Promise<{ entity: User | Pharmacy; accessToken: string; refreshToken: string }> {
    let entity: User | Pharmacy | null = null;
    
    if (role === 'admin') {
      entity = await this.userRepo.findOne({ where: { email, role: 'admin' } });
    } else if (role === 'pharmacy') {
      entity = await this.pharmacyRepo.findOne({ where: { email } });
    } else {
      entity = await this.userRepo.findOne({ where: { email } });
    }

    if (!entity) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (entity.password === null) {
      throw new UnauthorizedException('Please use Google OAuth to login');
    }

    if (!entity.password) {
      throw new UnauthorizedException('Please use Google OAuth to login');
    }

    const isPasswordValid = await bcrypt.compare(password, entity.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    let actualRole = role;
    if (role === 'user' && (entity as User).role === 'admin') {
      actualRole = 'admin';
    }

    const tokens = await this.generateTokens(entity, actualRole);
    await this.storeRefreshToken(entity, actualRole, tokens.refreshToken);
    
    return {
      entity,
      ...tokens,
    };
  }

  async generateTokens(entity: User | Pharmacy, role: string) {
    const payload = {
      sub: entity.id,
      email: entity.email,
      role: role,
      type: role === 'pharmacy' ? 'pharmacy' : 'user',
    };

    const accessToken = this.jwtService.sign(payload);

    const refreshToken = this.jwtService.sign(
      { ...payload, refresh: true },
      { expiresIn: '7d' }
    );

    return { accessToken, refreshToken };
  }

  async storeRefreshToken(entity: User | Pharmacy, role: string, refreshToken: string) {
    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 7); // 7 days

    if (role === 'pharmacy') {
      await this.pharmacyRepo.update(entity.id, {
        refreshToken: hashedRefreshToken,
        refreshTokenExpiry: expiryDate,
      } as any);
    } else {
      await this.userRepo.update(entity.id, {
        refreshToken: hashedRefreshToken,
        refreshTokenExpiry: expiryDate,
      } as any);
    }
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = this.jwtService.verify(refreshToken);
      
      if (!payload.refresh) {
        throw new UnauthorizedException('Invalid token');
      }

      let entity: User | Pharmacy | null = null;
      
      if (payload.type === 'pharmacy') {
        entity = await this.pharmacyRepo.findOne({ where: { id: payload.sub } });
      } else {
        entity = await this.userRepo.findOne({ where: { id: payload.sub } });
      }

      if (!entity || !(entity as any).refreshToken) {
        throw new UnauthorizedException('Invalid token');
      }

      const isValid = await bcrypt.compare(refreshToken, (entity as any).refreshToken);
      if (!isValid) {
        throw new UnauthorizedException('Invalid token');
      }

      if (new Date() > new Date((entity as any).refreshTokenExpiry)) {
        throw new UnauthorizedException('Token expired');
      }

      const tokens = await this.generateTokens(entity, payload.role);
      
      await this.storeRefreshToken(entity, payload.role, tokens.refreshToken);
      
      return tokens;
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: number, type: 'user' | 'pharmacy') {
    if (type === 'pharmacy') {
      await this.pharmacyRepo.update(userId, {
        refreshToken: null,
        refreshTokenExpiry: null,
      } as any);
    } else {
      await this.userRepo.update(userId, {
        refreshToken: null,
        refreshTokenExpiry: null,
      } as any);
    }
  }

  private generateOtp(): string {
    const n = randomInt(0, 1000000);
    return n.toString().padStart(6, '0');
  }

  private async findEntityByEmail(email: string, role: 'user'|'pharmacy'): Promise<User | Pharmacy | null> {
    if (role === 'pharmacy') {
      return await this.pharmacyRepo.findOne({ where: { email } });
    } else {
      return await this.userRepo.findOne({ where: { email } });
    }
  }

  async sendResetOtp(email: string, role: 'user'|'pharmacy') {
    const entity = await this.findEntityByEmail(email, role);
    if (!entity) {
      this.logger.debug(`Forgot password requested for unknown email: ${email}`);
      return;
    }

    const otp = this.generateOtp();
    const otpHash = await bcrypt.hash(otp, 10);
    const expiry = new Date(Date.now() + 10 * 60 * 1000); 

    if (role === 'pharmacy') {
      await this.pharmacyRepo.update(entity.id, {
        resetOtpHash: otpHash,
        resetOtpExpiry: expiry,
      });
    } else {
      await this.userRepo.update(entity.id, {
        resetOtpHash: otpHash,
        resetOtpExpiry: expiry,
      });
    }

    try {
      await this.emailService.sendOtpEmail(email, otp);
    } catch (err) {
      this.logger.log(`OTP for ${email}: ${otp}`);
    }
  }

  async verifyOtpAndResetPassword(
    email: string,
    role: 'user'|'pharmacy',
    otp: string,
    newPassword: string,
  ): Promise<boolean> {
    const entity = await this.findEntityByEmail(email, role);
    if (!entity || !entity.resetOtpHash || !entity.resetOtpExpiry) return false;

    if (new Date() > new Date(entity.resetOtpExpiry)) {
      return false;
    }

    const match = await bcrypt.compare(otp, entity.resetOtpHash);
    if (!match) return false;

    const passRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~])[A-Za-z\d!@#$%^&*()_\-+=\[{\]};:'",<.>/?\\|`~]{8,32}$/;
    if (!passRegex.test(newPassword)) {
      throw new Error('New password does not meet complexity requirements');
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    if (role === 'pharmacy') {
      await this.pharmacyRepo.update(entity.id, {
        password: hashed,
        resetOtpHash: null,
        resetOtpExpiry: null,
      });
    } else {
      await this.userRepo.update(entity.id, {
        password: hashed,
        resetOtpHash: null,
        resetOtpExpiry: null,
      });
    }

    return true;
  }

    async validateAdmin(email: string, password: string): Promise<User | null> {
    const admin = await this.userRepo.findOne({ where: { email, role: 'admin' } });
    if (!admin) return null;

    const match = await bcrypt.compare(password, admin.password);
    return match ? admin : null;
  }

  async validateGoogleToken(token: string) {
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken: token,
        audience: this.configService.get('GOOGLE_CLIENT_ID'),
      });

      const payload = ticket.getPayload();
      
      if (!payload) {
        throw new UnauthorizedException('Invalid Google token');
      }

      return {
        email: payload.email,
        name: payload.name,
        givenName: payload.given_name,
        familyName: payload.family_name,
        picture: payload.picture,
        emailVerified: payload.email_verified,
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid Google token');
    }
  }

async googleLogin(
  token: string,
  requestedRole: 'user' | 'pharmacy' | 'admin'
): Promise<{ entity: User | Pharmacy; accessToken: string; refreshToken: string }> {
  const googleUser = await this.validateGoogleToken(token);
  
  if (!googleUser.email) {
    throw new UnauthorizedException('No email provided by Google');
  }

  let entity: User | Pharmacy | null = null;
  
  if (requestedRole === 'pharmacy') {
    entity = await this.pharmacyRepo.findOne({ where: { email: googleUser.email } });
  } else {
    entity = await this.userRepo.findOne({ where: { email: googleUser.email } });
  }

  if (!entity) {
    throw new UnauthorizedException('Account not found. Please sign up first.');
  }

  if (entity.password === null && requestedRole !== 'admin') {
    const actualRole = (entity as User).role === 'admin' ? 'admin' : requestedRole;
    
    const tokens = await this.generateTokens(entity, actualRole);
    await this.storeRefreshToken(entity, actualRole, tokens.refreshToken);
    
    return {
      entity,
      ...tokens,
    };
  }

  let actualRole = requestedRole;
  if (requestedRole === 'user' && (entity as User).role === 'admin') {
    actualRole = 'admin';
  }

  const tokens = await this.generateTokens(entity, actualRole);
  await this.storeRefreshToken(entity, actualRole, tokens.refreshToken);
  
  return {
    entity,
    ...tokens,
  };
}

  async googleSignup(
    token: string,
    role: 'user' | 'pharmacy',
    additionalData?: Record<string, any>
  ): Promise<{ entity: User | Pharmacy; accessToken: string; refreshToken: string }> {
    const googleUser = await this.validateGoogleToken(token);
    
    if (!googleUser.email) {
      throw new UnauthorizedException('No email provided by Google');
    }

    let existingEntity: User | Pharmacy | null = null;
    
    if (role === 'pharmacy') {
      existingEntity = await this.pharmacyRepo.findOne({ where: { email: googleUser.email } });
    } else {
      existingEntity = await this.userRepo.findOne({ where: { email: googleUser.email } });
    }

    if (existingEntity) {
      const tokens = await this.generateTokens(existingEntity, role);
      await this.storeRefreshToken(existingEntity, role, tokens.refreshToken);
      
      return {
        entity: existingEntity,
        ...tokens,
      };
    }

    let entity: User | Pharmacy;
    
    if (role === 'pharmacy') {
      const pharmacyData: Partial<Pharmacy> = {
        name: googleUser.name || additionalData?.name || 'New Pharmacy',
        email: googleUser.email,
        password: null as any, 
        phone: additionalData?.phone || '0000000000',
        latitude: additionalData?.latitude || 0,
        longitude: additionalData?.longitude || 0,
      };
      
      entity = this.pharmacyRepo.create(pharmacyData);
      entity = await this.pharmacyRepo.save(entity as Pharmacy);
    } else {
      const userData: Partial<User> = {
        fullName: googleUser.name || additionalData?.fullName || 'New User',
        email: googleUser.email,
        password: null as any, 
        phone: additionalData?.phone || '0000000000',
        dateOfBirth: additionalData?.dateOfBirth || null,
        role: 'user',
      };
      
      entity = this.userRepo.create(userData);
      entity = await this.userRepo.save(entity as User);
    }

    const tokens = await this.generateTokens(entity, role);
    await this.storeRefreshToken(entity, role, tokens.refreshToken);
    
    return {
      entity,
      ...tokens,
    };
  }
}
