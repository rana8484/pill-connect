import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  getRequest(context: ExecutionContext) {
    const ctx = GqlExecutionContext.create(context);
    return ctx.getContext().req;
  }

  handleRequest(err: any, user: any, info: any, context: ExecutionContext) {

    if (err || !user) {
      throw err || new UnauthorizedException('Invalid or expired token');
    }

    const ctx = GqlExecutionContext.create(context);
    const resolverName = ctx.getHandler().name;
    
    if (resolverName.startsWith('admin') && user.role !== 'admin') {
      throw new UnauthorizedException('Admin access required');
    }

    return user;
  }
}
