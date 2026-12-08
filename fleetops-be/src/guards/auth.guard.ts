import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { auth } from "@/lib/auth";

@Injectable()
export class AuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();

    const session = await auth.api.getSession({
      headers: request.headers,
    });


    if (!session?.user) {
      throw new UnauthorizedException("Unauthorized");
    }

    // attach user on request for later use if needed
    request.user = session.user;

    return true;
  }
}