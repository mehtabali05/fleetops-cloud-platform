import { Module, Global } from "@nestjs/common";
import { SecurityPolicyService } from "./security-policy.service";
import { SystemLogsService } from "./system-logs.service";
import { SecurityController } from "./security.controller";
import { CleanupService } from "./cleanup.service";

@Global()
@Module({
  providers: [SecurityPolicyService, SystemLogsService, CleanupService],
  controllers: [SecurityController],
  exports: [SecurityPolicyService, SystemLogsService],
})
export class SecurityModule { }
