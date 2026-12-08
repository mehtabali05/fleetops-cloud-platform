import { Injectable, Logger } from "@nestjs/common";
import { database } from "@/configs/connection.config";
import { notifications, users, customers } from "@/schemas/schema";
import { eq, desc, and } from "drizzle-orm";
import { createId } from "@paralleldrive/cuid2";
import { brevoTransactionApi, brevoSmsApi } from "@/configs/brevo.config";
import * as Brevo from "@sendinblue/client";
import { NotificationsGateway } from "./notifications.gateway";

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly gateway: NotificationsGateway) { }

  /**
   * Internal core method to save and optionally deliver a notification.
   * Performs preference checks based on user role and settings.
   */
  async createNotification(data: {
    userId: string;
    title: string;
    description: string;
    type: "Rental" | "Service" | "Payment" | "System";
    sendEmail?: boolean;
    sendSms?: boolean;
    emailSubject?: string;
    preferenceKey?: string; // Optional: specific toggle to check
  }) {
    try {
      // 1. Fetch User & Preferences
      const user = await database.query.users.findFirst({
        where: eq(users.id, data.userId),
        with: { userSettings: true }
      });

      if (!user) return;

      // 2. Permission Check (Staff & Admin)
      if (user.role !== 'customer') {
        // Staff/Admin only get in-app notifications via socket
        if (data.preferenceKey && user.userSettings) {
          if ((user.userSettings as any)[data.preferenceKey] === false) {
            this.logger.debug(`Notification suppressed for user ${data.userId} due to preference: ${data.preferenceKey}`);
            return;
          }
        }
      } else {
        // For Customer, we also check their specific preference table (handled in notifyCustomer usually, 
        // but here as a fallback or for direct calls)
        const customer = await database.query.customers.findFirst({
          where: eq(customers.userId, data.userId),
        });
        if (customer && data.preferenceKey && (customer as any)[data.preferenceKey] === false) {
          return;
        }
      }

      // 3. Save to Database (Always for history)
      const [newNotification] = await database
        .insert(notifications)
        .values({
          id: createId(),
          userId: data.userId,
          title: data.title,
          description: data.description,
          type: data.type,
          isUnread: true,
          relatedId: (data as any).relatedId,
        })
        .returning();

      // 4. Emit Real-Time Event (Socket)
      this.gateway.sendNotification(data.userId, {
        ...newNotification,
        userId: this.toDisplayUserId(data.userId)
      });

      this.logger.log(`Real-time notification emitted for user ${user.role} (${data.userId}): ${data.title}`);

      // 5. Delivery Channels (Only for Customers as per requirement)
      if (user.role === 'customer') {
        if (data.sendEmail && user.email) {
          this.sendEmail(user.email, user.name, data.emailSubject || data.title, data.description);
        }

        if (data.sendSms && user.phoneNumber) {
          this.sendSms(user.phoneNumber, data.description);
        }
      }

      return newNotification;
    } catch (error: any) {
      this.logger.error(`Error in createNotification for user ${data.userId}: ${error.message}`);
    }
  }

  /**
   * Mass notify staff roles based on context & branch
   */
  async notifyRoles(data: {
    roles: ("admin" | "manager" | "technician" | "customer")[];
    branchId?: string | null;
    title: string;
    description: string;
    type: "Rental" | "Service" | "Payment" | "System";
    excludeUserId?: string;
    preferenceKey?: string;
    relatedId?: string;
    adminDescription?: string; // Optional specialized desc for Admin
  }) {
    try {
      const targetUsers = await database.query.users.findMany({
        where: (u, { and, or, eq, inArray }) => {
          const conditions = [inArray(u.role, data.roles)];
          if (data.branchId) {
            conditions.push(or(eq(u.role, "admin"), eq(u.branchId, data.branchId))!);
          }
          return and(...conditions);
        },
      });

      for (const user of targetUsers) {
        if (user.id === data.excludeUserId) continue;

        const finalDescription = (user.role === 'admin' && data.adminDescription) 
          ? data.adminDescription 
          : data.description;

        await this.createNotification({
          userId: user.id,
          title: data.title,
          description: finalDescription,
          type: data.type,
          preferenceKey: data.preferenceKey,
          // @ts-ignore
          relatedId: data.relatedId,
        });
      }
    } catch (error: any) {
      this.logger.error(`Error in notifyRoles: ${error.message}`);
    }
  }

  /**
   * Specifically notify a customer (checks customer-specific toggles)
   */
  async notifyCustomer(customerId: string, data: {
    title: string;
    description: string;
    type: "Rental" | "Service" | "Payment" | "System";
    preferenceKey?: string;
    sendEmail?: boolean;
    sendSms?: boolean;
  }) {
    try {
      const customer = await database.query.customers.findFirst({
        where: eq(customers.id, customerId),
      });

      if (!customer || !customer.userId) return;

      // Check Customer Preferences from customers table
      if (data.preferenceKey && (customer as any)[data.preferenceKey] === false) {
        this.logger.debug(`Notification suppressed for customer ${customerId} due to preference: ${data.preferenceKey}`);
        return;
      }

      await this.createNotification({
        userId: customer.userId,
        title: data.title,
        description: data.description,
        type: data.type,
        sendEmail: data.sendEmail ?? customer.notifyEmail ?? true,
        sendSms: data.sendSms ?? customer.notifySms ?? true,
        preferenceKey: data.preferenceKey,
      });
    } catch (error: any) {
      this.logger.error(`Error notifying customer ${customerId}: ${error.message}`);
    }
  }

  private async sendEmail(toEmail: string, toName: string, subject: string, content: string) {
    try {
      const sendSmtpEmail = new Brevo.SendSmtpEmail();
      sendSmtpEmail.subject = subject;
      sendSmtpEmail.htmlContent = `
        <html>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
              <h2 style="color: #2D3339; font-size: 18px; margin-bottom: 20px;">${subject}</h2>
              <p style="margin-bottom: 15px;">Hi ${toName},</p>
              <p style="margin-bottom: 25px; line-height: 1.5;">${content}</p>
              <hr style="border: 0; border-top: 1px solid #eee; margin: 25px 0;" />
              <p style="font-size: 11px; color: #999; text-align: center;">
                This is an automated notification from RV Rental System.
                Please do not reply to this email.
              </p>
            </div>
          </body>
        </html>
      `;
      sendSmtpEmail.sender = { name: "RV Rental", email: process.env.BREVO_SENDER_EMAIL || "no-reply@rvrental.com" };
      sendSmtpEmail.to = [{ email: toEmail, name: toName }];

      await brevoTransactionApi.sendTransacEmail(sendSmtpEmail);
      this.logger.log(`Email sent to ${toEmail}`);
    } catch (error: any) {
      const msg = error.response?.body?.message || error.message || "Unknown error";
      if (msg.includes("unrecognised IP address")) {
        this.logger.error(`🔴 BREVO EMAIL ERROR: IP ${msg.split("address ")[1] || ""} is not whitelisted.`);
      } else {
        this.logger.error(`Error sending email to ${toEmail}: ${msg}`);
      }
    }
  }

  private async sendSms(phoneNumber: string, content: string) {
    try {
      const sendTransacSms = new Brevo.SendTransacSms();
      sendTransacSms.sender = "RVRental";
      sendTransacSms.recipient = phoneNumber.replace(/[^0-9]/g, '');
      sendTransacSms.content = content.length > 160 ? content.substring(0, 157) + "..." : content;

      await brevoSmsApi.sendTransacSms(sendTransacSms);
      this.logger.log(`SMS sent to ${phoneNumber}`);
    } catch (error: any) {
      const msg = error.response?.body?.message || error.message || "Unknown error";
      this.logger.error(`Error sending SMS to ${phoneNumber}: ${msg}`);
    }
  }

  async getNotifications(userId: string) {
    return await database.query.notifications.findMany({
      where: eq(notifications.userId, userId),
      orderBy: [desc(notifications.createdAt)],
    });
  }

  async markAsRead(id: string) {
    return await database
      .update(notifications)
      .set({ isUnread: false })
      .where(eq(notifications.id, id))
      .returning();
  }

  async deleteNotification(id: string) {
    return await database.delete(notifications).where(eq(notifications.id, id)).returning();
  }

  async getUnreadCount(userId: string) {
    const result = await database.query.notifications.findMany({
      where: and(eq(notifications.userId, userId), eq(notifications.isUnread, true)),
    });
    return result.length;
  }

  private toDisplayUserId(id: string) {
    return `US-${id.slice(-6).toUpperCase()}`;
  }
} 
