import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { auth } from '@/lib/auth';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    
    // Use request.user if already populated by AuthGuard, otherwise get session
    let user = request.user;
    if (!user) {
      const session = await auth.api.getSession({
        headers: request.headers
      });
      if (!session) {
        throw new UnauthorizedException('You must be logged in to access this resource');
      }
      user = session.user;
      request.user = user;
    }

    if (!user) {
      throw new UnauthorizedException('User profile not found');
    }

    const hasRole = requiredRoles.some((role) => user.role === role);
    
    if (!hasRole) {
      throw new ForbiddenException('You do not have permission to access this resource');
    }

    return true;
  }
}
