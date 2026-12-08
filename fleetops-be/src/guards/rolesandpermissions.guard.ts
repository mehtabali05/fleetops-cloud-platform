import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from "@nestjs/common";
import { database } from "@/configs/connection.config";
import { PermissionType, users } from "@/schemas/schema";
import { eq } from "drizzle-orm";

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private requiredPermission: PermissionType) { }

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const userId = request.user?.id;

    if (!userId) throw new ForbiddenException("No user in request");

    const [user] = await database.select({ permissions: users.permissions })
      .from(users)
      .where(eq(users.id, userId));

    if (!user?.permissions || !user.permissions.includes(this.requiredPermission)) {
      throw new ForbiddenException("You do not have permission");
    }

    return true;
  }
}