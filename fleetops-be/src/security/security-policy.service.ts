import { Injectable, OnModuleInit } from "@nestjs/common";
import { database } from "@/configs/connection.config";
import { systemSecuritySettings } from "@/schemas/schema";
import { eq } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";

@Injectable()
export class SecurityPolicyService implements OnModuleInit {
  private cache: any = null;
  private readonly DEFAULT_SETTINGS = {
    passwordMinLength: 8,
    passwordRequireNumber: true,
    passwordRequireSymbol: true,
    twoFactorEnabled: false,
    otpExpirySeconds: 300,
    otpMaxRetries: 3,
    sessionTimeoutMinutes: 30,
  };

  async onModuleInit() {
    await this.refreshCache();
  }

  async getSettings() {
    if (!this.cache) {
      await this.refreshCache();
    }
    return this.cache;
  }

  async refreshCache() {
    try {
      const [settings] = await database.select().from(systemSecuritySettings).limit(1);
      this.cache = settings || { ...this.DEFAULT_SETTINGS };
    } catch (error) {
      console.error("Failed to fetch security settings, using defaults", error);
      this.cache = { ...this.DEFAULT_SETTINGS };
    }
  }

  async updateSettings(dto: any) {
    const settings = await this.getSettings();
    
    // Filter only allowed keys
    const allowedKeys = Object.keys(this.DEFAULT_SETTINGS);
    const filteredDto: any = {};
    allowedKeys.forEach(key => {
      if (dto[key] !== undefined) filteredDto[key] = dto[key];
    });

    if (settings.id) {
        await database.update(systemSecuritySettings)
            .set(filteredDto)
            .where(eq(systemSecuritySettings.id, settings.id));
    } else {
        await database.insert(systemSecuritySettings).values({
            id: createId(),
            ...filteredDto
        });
    }
    await this.refreshCache();
  }

  validatePassword(password: string): { isValid: boolean; message?: string } {
    const settings = this.cache || this.DEFAULT_SETTINGS;
    if (password.length < settings.passwordMinLength) {
      return { isValid: false, message: `Password must be at least ${settings.passwordMinLength} characters long.` };
    }
    if (settings.passwordRequireNumber && !/\d/.test(password)) {
      return { isValid: false, message: "Password must contain at least one number." };
    }
    if (settings.passwordRequireSymbol && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
        return { isValid: false, message: "Password must contain at least one special character." };
    }
    return { isValid: true };
  }
}
