import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { database } from "../configs/connection.config";
import * as schema from "@/schemas/schema";
import { betterAuth } from "better-auth";
import { admin as adminPlugin, twoFactor } from "better-auth/plugins";
import { desc } from "drizzle-orm";
import { env } from "@/utils/env";
import { ac, admin, manager, technician, customer } from "./permission";
import { createId } from "@paralleldrive/cuid2";
import { brevoTransactionApi } from "@/configs/brevo.config";
import * as Brevo from "@sendinblue/client";

const isProduction = process.env.NODE_ENV === "production";

async function sendOTPEmail(email: string, name: string, otp: string) {
    try {
        const settings = await getSecuritySettings();
        if (!settings.twoFactorEnabled) {
            console.log(`[2FA DEBUG] Skipping email dispatch: Global policy is OFF`);
            return;
        }

        const sendSmtpEmail = new Brevo.SendSmtpEmail();
        sendSmtpEmail.subject = "Verification Code";
        sendSmtpEmail.htmlContent = `
            <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
                <h2 style="color: #0ea5e9;">Security Verification</h2>
                <p>Hello ${name},</p>
                <p>Your verification code is:</p>
                <div style="font-size: 24px; font-weight: bold; padding: 10px; background: #f0f9ff; color: #0369a1; text-align: center; border-radius: 4px; letter-spacing: 4px;">
                    ${otp}
                </div>
                <p>This code will expire in 5 minutes. If you did not request this, please ignore this email.</p>
            </div>
        `;
        sendSmtpEmail.sender = { name: "RV Security", email: env.BREVO_SENDER_EMAIL };
        sendSmtpEmail.to = [{ email, name }];
        await brevoTransactionApi.sendTransacEmail(sendSmtpEmail);
    } catch (e) {
        console.error("Failed to send OTP email:", e);
    }
}

// Simplified settings fetch for auth level (avoids NestJS DI issues in this specific file)
async function getSecuritySettings() {
    const DEFAULT = {
        passwordMinLength: 8,
        passwordRequireNumber: true,
        passwordRequireSymbol: true,
        twoFactorEnabled: false,
        sessionTimeoutMinutes: 30,
    };
    try {
        const [settings] = await database
            .select()
            .from(schema.systemSecuritySettings)
            .orderBy(desc(schema.systemSecuritySettings.createdAt)) // Get most recent
            .limit(1);

        if (settings) {
            console.log(`[AUTH DEBUG] Fetched settings: 2FA=${settings.twoFactorEnabled}, ID=${settings.id}`);
            return {
                ...settings,
                twoFactorEnabled: settings.twoFactorEnabled === true,
                passwordRequireNumber: settings.passwordRequireNumber === true,
                passwordRequireSymbol: settings.passwordRequireSymbol === true,
            };
        }
        return DEFAULT;
    } catch (e) {
        console.error("[AUTH DEBUG] Error fetching security settings:", e);
        return DEFAULT;
    }
}

async function logAudit(action: string, userId: string | null, details: any, request?: any) {
    try {
        let ip = "unknown";
        let ua = "unknown";

        if (request?.headers?.get) {
            ip = request.headers.get("x-forwarded-for") || "unknown";
            ua = request.headers.get("user-agent") || "unknown";
        }

        await database.insert(schema.systemLogs).values({
            id: createId(),
            userId,
            action,
            details: JSON.stringify(details),
            ipAddress: ip,
            userAgent: ua,
        });
    } catch (e) {
        console.error("Audit Logging Failed:", e);
    }
}

export const auth = betterAuth({
    baseURL: env.BETTER_AUTH_BASE_URL,
    database: drizzleAdapter(database, { provider: "pg", schema }),
    secret: env.COOKIE_SECRET,
    // trustedOrigins: [env.FRONTEND_DOMAIN],
    trustedOrigins: [
        "http://localhost:4000",
        "https://rv-rental-fe.vercel.app",
        "http://localhost:3000",
        "http://localhost:5173",
    ],
    session: {
        expiresIn: 60 * 60 * 24 * 7, // Default max
        updateAge: 60 * 60 * 24,
        cookieCache: {
            enabled: true,
            maxAge: 5 * 60,
        },
    },
    advanced: {
        useSecureCookies: isProduction,
        cookies: {
            session_token: {
                attributes: {
                    sameSite: isProduction ? "none" : "lax",
                    httpOnly: isProduction,
                    secure: isProduction,
                },
            },
        },
    },
    databaseHooks: {
        user: {
            create: {
                before: async (user: any) => {
                    return {
                        data: {
                            ...user,
                            role: (user as any)?.role ?? "customer",
                        },
                    };
                },
                after: async (user: any) => {
                    await database.insert(schema.systemLogs).values({
                        id: createId(),
                        userId: user.id,
                        action: "USER_CREATED",
                        details: JSON.stringify({ email: user.email, role: (user as any).role }),
                    });
                }
            },
            update: {
                before: async (user: any) => {
                    return { data: user };
                }
            }
        },
        session: {
            create: {
                before: async (session: any) => {
                    const settings = await getSecuritySettings();
                    const expiresAt = new Date(Date.now() + settings.sessionTimeoutMinutes * 60 * 1000);
                    return {
                        data: {
                            ...session,
                            expiresAt,
                        }
                    };
                }
            }
        }
    },
    events: {
        session: {
            created: async ({ session, user }: { session: any; user: any }) => {
                await database.insert(schema.systemLogs).values({
                    id: createId(),
                    userId: user.id,
                    action: "LOGIN_SUCCESS",
                    details: JSON.stringify({ sessionId: session.id }),
                });
            },
            deleted: async ({ session }: { session: any }) => {
                await database.insert(schema.systemLogs).values({
                    id: createId(),
                    userId: session.userId,
                    action: "LOGOUT",
                    details: JSON.stringify({ sessionId: session.id }),
                });
            }
        }
    },
    plugins: [
        adminPlugin({
            adminRoles: ["admin", "manager"],
            defaultRole: "customer",
            ac,
            roles: {
                admin,
                manager,
                technician,
                customer
            },
        }),
        /* 
        // TEMPORARY DISABLE: Commenting out twoFactor plugin to stop OTP loops and Brevo errors
        twoFactor({
            twoFactorRequired: async (user: any) => {
                console.log(`[2FA DEBUG] [NUCLEAR] Hardcoded to SKIP for ${user?.email}`);
                return false; 
            },
            otpOptions: {
                hashOTP: true,
                async sendOTP({ user, otp }: { user: any; otp: string }) {
                    console.log(`[2FA DEBUG] [OTP] Attempting to send OTP. User: ${user.email}, ID: ${user.id}`);
                    await sendOTPEmail(user.email, user.name, otp);
                    console.log(`[2FA DEBUG] [OTP] Email dispatched for user: ${user.email}`);
                    await database.insert(schema.systemLogs).values({
                        id: createId(),
                        userId: user.id,
                        action: "OTP_SENT",
                        details: JSON.stringify({ email: user.email }),
                    });
                },
            }
        }),
        */
    ],
    emailAndPassword: {
        enabled: true,
        sendResetPassword: async ({ user, url }: { user: any; url: string }) => {
            try {
                const sendSmtpEmail = new Brevo.SendSmtpEmail();
                sendSmtpEmail.subject = "Reset Your Password – Roaming Bears";
                sendSmtpEmail.htmlContent = `
                    <div style="font-family: sans-serif; padding: 28px; border: 1px solid #e2e8f0; border-radius: 12px; max-width: 520px; margin: 0 auto;">
                        <h2 style="color: #0ea5e9; margin-bottom: 8px;">Password Reset Request</h2>
                        <p style="color: #475569;">Hello ${user.name},</p>
                        <p style="color: #475569;">We received a request to reset your <strong>Roaming Bears</strong> account password. Click the button below to choose a new one.</p>
                        <div style="text-align: center; margin: 32px 0;">
                            <a href="${url}" style="background-color: #7EC8D3; color: #1e293b; padding: 13px 36px; border-radius: 10px; text-decoration: none; font-weight: 600; font-size: 15px; display: inline-block;">
                                Reset Password
                            </a>
                        </div>
                        <p style="color: #94a3b8; font-size: 13px;">This link expires in <strong>1 hour</strong>. If you did not request a password reset, you can safely ignore this email — your account remains secure.</p>
                        <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 24px 0;" />
                        <p style="color: #cbd5e1; font-size: 12px;">Roaming Bears — Smart RV Management</p>
                    </div>
                `;
                sendSmtpEmail.sender = { name: "Roaming Bears", email: env.BREVO_SENDER_EMAIL };
                sendSmtpEmail.to = [{ email: user.email, name: user.name }];
                await brevoTransactionApi.sendTransacEmail(sendSmtpEmail);
            } catch (e) {
                console.error("Failed to send reset password email:", e);
            }
        },
    },
    emailVerification: {
        // autoSignInAfterVerification: true,
        sendOnSignUp: false,
    },
    hooks: {
        before: async (context: any) => {
            const endpoint = context?.endpoint || "";
            const body = context?.body || {};
            // console.log(`[AUTH DEBUG] Global Hook Triggered: ${endpoint}`);
            
            // Password Policy Enforcement
            const isSignUp = endpoint.includes("/sign-up") || endpoint.includes("/signup");
            const isChangePassword = endpoint.includes("/change-password");
            const isUpdateUser = endpoint.includes("/update-user");
            const isAdminAction = endpoint.includes("/admin/create-user") || endpoint.includes("/admin/update-user");
            
            if (isSignUp || isChangePassword || isUpdateUser || isAdminAction || endpoint.includes("/sign-in/email")) {
                console.log(`[AUTH DEBUG] Auth Action: ${endpoint}. Body keys: ${Object.keys(body).join(", ")}`);
            }
            
            if (isSignUp || isChangePassword || isUpdateUser || isAdminAction) {
                const password = body?.password || body?.newPassword;
                console.log(`[AUTH DEBUG] Password validation check for ${endpoint}. Password present: ${!!password}`);
                
                if (password) {
                    const settings = await getSecuritySettings();
                    console.log(`[AUTH DEBUG] Policy: MinLen=${settings.passwordMinLength}, Num=${settings.passwordRequireNumber}, Sym=${settings.passwordRequireSymbol}`);
                    
                    if (password.length < settings.passwordMinLength) {
                        console.log(`[AUTH DEBUG] Validation Failed: Length ${password.length} < ${settings.passwordMinLength}`);
                        throw new Error(`Password must be at least ${settings.passwordMinLength} characters.`);
                    }
                    if (settings.passwordRequireNumber && !/\d/.test(password)) {
                        console.log(`[AUTH DEBUG] Validation Failed: Missing number`);
                        throw new Error("Password must contain at least one number.");
                    }
                    if (settings.passwordRequireSymbol && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
                        console.log(`[AUTH DEBUG] Validation Failed: Missing symbol`);
                        throw new Error("Password must contain at least one special character.");
                    }
                    console.log("[AUTH DEBUG] Password validation successful.");
                }
            }
            return { context };
        },
        after: async (context: any) => {
            const endpoint = context?.endpoint || "";
            const response = context?.response;
            if (endpoint.includes("/sign-in/email")) {
                const responseClone = response.clone();
                const status = responseClone.status;
                try {
                    const body = await responseClone.json();
                    console.log(`[AUTH DEBUG] Sign-in response status: ${status}, Body: ${JSON.stringify(body)}`);
                    if (body.twoFactorRequired) {
                        console.log("[AUTH DEBUG] 2FA is definitely required in this response.");
                    }
                } catch (e) {
                    console.log(`[AUTH DEBUG] Sign-in response status: ${status}, (non-JSON body)`);
                }
            }
            return { response };
        }
    },
    user: {
        modelName: "users",

        changeEmail: {
            enabled: true,
            sendChangeEmailVerification: async () => { },
        },
        deleteUser: {
            enabled: true,
            sendDeleteAccountVerification: async () => { },
            beforeDelete: async () => { },
            afterDelete: async () => { },
        },
    },
});