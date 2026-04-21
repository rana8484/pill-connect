import { Controller, Post, Body, Req, Res, HttpStatus, UseGuards, ServiceUnavailableException } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './authService';
import { JwtAuthGuard } from './jwt/jwt-auth.guard';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { RestRegistrationGuard } from '../admin/guards/rest-registration.guard';
import { SystemConfigService } from '../admin/systemconfig/system-config.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly systemConfigService: SystemConfigService, 
  ) {}

  @Post('login')
  async login(
    @Body() body: { email: string; password: string; role: 'user' | 'pharmacy' | 'admin' },
    @Res() res: Response
  ) {
    if (!body.email || !body.password || !body.role) {
      return res.status(400).json({ message: 'Email, password, and role are required' });
    }

    try {
      const { entity, accessToken, refreshToken } = await this.authService.login(
        body.email,
        body.password,
        body.role
      );

      return res.json({
        message: 'Logged in',
        data: entity,
        tokens: {
          accessToken,
          refreshToken,
        },
      });
    } catch (err: any) {
      return res.status(401).json({ message: err.message || 'Invalid credentials' });
    }
  }

  @UseGuards(RestRegistrationGuard) 
  @Post('signup')
  async signup(@Body() body: any, @Res() res: Response) {
    try {
      const { role, ...data } = body;

      if (!role || (role !== 'user' && role !== 'pharmacy')) {
        return res.status(400).json({ message: 'Invalid or missing role' });
      }

      if (!data.googleId && !data.password) {
        return res.status(400).json({ message: 'Password is required for regular signup' });
      }

      const { entity, accessToken, refreshToken } = await this.authService.signup({ role, ...data });

      return res.json({
        message: 'Account created',
        data: entity,
        tokens: {
          accessToken,
          refreshToken,
        },
      });
    } catch (err: any) {
      return res.status(400).json({ message: err.message });
    }
  }

  @Post('refresh')
  async refresh(@Body() body: { refreshToken: string }, @Res() res: Response) {
    try {
      const tokens = await this.authService.refreshToken(body.refreshToken);
      return res.json(tokens);
    } catch (err: any) {
      return res.status(401).json({ message: err.message });
    }
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(@Req() req: any, @Res() res: Response) {
    try {
      const { userId, type } = req.user;
      await this.authService.logout(userId, type);
      return res.json({ message: 'Logged out successfully' });
    } catch (err: any) {
      return res.status(500).json({ message: 'Logout failed' });
    }
  }

  @Post('forgot-password')
  async forgotPassword(@Body() body: ForgotPasswordDto, @Res() res: Response) {
    try {
      await this.authService.sendResetOtp(body.email, body.role);
      return res.status(HttpStatus.OK).json({ message: 'If the email exists, an OTP was sent.' });
    } catch (err: any) {
      return res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({ message: 'Failed to process request' });
    }
  }

  @Post('verify-otp')
  async verifyOtp(@Body() body: VerifyOtpDto, @Res() res: Response) {
    try {
      const ok = await this.authService.verifyOtpAndResetPassword(
        body.email,
        body.role,
        body.otp,
        body.newPassword,
      );
      if (!ok) return res.status(HttpStatus.BAD_REQUEST).json({ message: 'Invalid or expired OTP' });
      return res.json({ message: 'Password reset successful' });
    } catch (err: any) {
      return res.status(HttpStatus.BAD_REQUEST).json({ message: err.message || 'Failed to reset password' });
    }
  }

@Post('google')
async googleLogin(
  @Body() body: { token: string; role: 'user' | 'pharmacy' | 'admin' },
  @Res() res: Response
) {
  try {
    const { entity, accessToken, refreshToken } = await this.authService.googleLogin(
      body.token,
      body.role
    );

    return res.json({
      message: 'Logged in with Google',
      data: entity,
      tokens: {
        accessToken,
        refreshToken,
      },
    });
  } catch (err: any) {
    if (err.message?.toLowerCase().includes('account not found') || 
        err.message?.toLowerCase().includes('please sign up')) {
      return res.status(404).json({ 
        message: 'Account not found. Please sign up first.',
        requiresSignup: true 
      });
    }
    
    return res.status(401).json({ message: err.message || 'Google login failed' });
  }
}

  @UseGuards(RestRegistrationGuard) 
  @Post('google-signup')
  async googleSignup(
    @Body() body: { 
      token: string; 
      role: 'user' | 'pharmacy';
      additionalData?: Record<string, any> 
    },
    @Res() res: Response
  ) {
    try {
      const { entity, accessToken, refreshToken } = await this.authService.googleSignup(
        body.token,
        body.role,
        body.additionalData
      );

      return res.json({
        message: 'Account created with Google',
        data: entity,
        tokens: {
          accessToken,
          refreshToken,
        },
      });
    } catch (err: any) {
      return res.status(400).json({ message: err.message || 'Google signup failed' });
    }
  }
}
