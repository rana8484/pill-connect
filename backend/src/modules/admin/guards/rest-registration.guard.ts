import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { SystemConfigService } from '../systemconfig/system-config.service';

@Injectable()
export class RestRegistrationGuard implements CanActivate {
  constructor(private readonly systemConfigService: SystemConfigService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    
    const isSignupPath = request.path.includes('/auth/signup') || 
                         request.path.includes('/auth/google-signup');
    
    if (isSignupPath) {
      const config = await this.systemConfigService.getConfig();
      
      if (!config.allowNewRegistrations) {
        throw new ForbiddenException(
          `New registrations are currently disabled.`
        );
      }
    }
    
    return true;
  }
}