import { Injectable } from "@nestjs/common";
import { database } from "@/configs/connection.config";
import { companySettings } from "@/schemas/schema";
import { eq } from "drizzle-orm";
import { UpdateCompanySettingsDto } from "./dto/update-company-settings.dto";

@Injectable()
export class CompanySettingsService {
  async getSettings() {
    const [settings] = await database.select().from(companySettings).limit(1);

    if (!settings) {
      // Create default settings if none exist
      const [newSettings] = await database
        .insert(companySettings)
        .values({
          name: "My RV Rental",
          email: "admin@example.com",
        })
        .returning();
      return newSettings;
    }

    return settings;
  }

  async updateSettings(dto: UpdateCompanySettingsDto) {
    const currentSettings = await this.getSettings();

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, createdAt, updatedAt, ...updateData } = dto as any;

    const [updated] = await database
      .update(companySettings)
      .set({
        ...updateData,
        updatedAt: new Date(),
      })
      .where(eq(companySettings.id, currentSettings.id))
      .returning();

    return updated;
  }
}
