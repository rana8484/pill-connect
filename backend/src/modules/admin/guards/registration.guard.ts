import { Injectable, CanActivate, ExecutionContext, BadRequestException } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { SystemConfigService } from '../systemconfig/system-config.service';

@Injectable()
export class RegistrationGuard implements CanActivate {
  constructor(
    private readonly systemConfigService: SystemConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const ctx = GqlExecutionContext.create(context);
    const info = ctx.getInfo();
    
    const isRegistrationMutation = info.fieldName.includes('register') || 
                                   info.fieldName.includes('signup') ||
                                   info.fieldName.includes('createUser');
    
    if (isRegistrationMutation) {
      const canRegister = await this.systemConfigService.canRegisterNewUsers();
      if (!canRegister) {
        throw new BadRequestException('New registrations are currently disabled. Please try again later.');
      }
    }

    return true;
  }
}