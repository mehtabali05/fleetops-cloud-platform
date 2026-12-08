// import { config } from "dotenv";
// import { log } from "./logger";
// import { z } from "zod";
// config();

// const schemaObject = z.object({
//   UPSTASH_VECTOR_REST_TOKEN: z.string(),
//   BREAVO_NEWSLETTER_LIST_ID: z.string(),
//   UPSTASH_VECTOR_REST_URL: z.string(),
//   CLOUDINARY_API_SECRET: z.string(),
//   CLOUDINARY_CLOUD_NAME: z.string(),
//   GOOGLE_CLIENT_SECRET: z.string(),
//   MYSQL_CONNECTION_URL: z.string(),
//   CLOUDINARY_API_KEY: z.string(),
//   GOOGLE_CLIENT_ID: z.string(),
//   BACKEND_DOMAIN: z.string(),
//   CLIENT_DOMAIN: z.string(),
//   COOKIE_SECRET: z.string(),
//   STRIPE_SECRET: z.string(),
//   BREVO_API_KEY: z.string(),
//   JWT_SECRET: z.string(),
//   FRONTEND_DOMAIN: z.string(),
//   SOUNDIIZ_API_KEY: z.string().optional(), // Soundiiz API key (optional for now)
//   DEEZER_APP_ID: z.string().optional(), // Deezer App ID (optional for now)
//   DEEZER_SECRET_KEY: z.string().optional(), // Deezer Secret Key (optional for now)
//   database: z.string(),
// });

// const envSchema = schemaObject.safeParse(process.env);

// if (!envSchema.success) {
//   const message = `Invalid environment variables: ${JSON.stringify(
//     envSchema.error.format(),
//     null,
//     4
//   )}`;

//   log.error(message);
//   throw new Error(message);
// }

// export const env = envSchema.data;


import { config } from "dotenv";
import { log } from "./logger";
import { z } from "zod";
config();

const schemaObject = z.object({
  // Keep these required but ensure they aren't empty strings in .env
  database: z.string().min(1, "Database URL is required"),
  JWT_SECRET: z.string().min(1, "JWT_SECRET is required"),
  COOKIE_SECRET: z.string().min(1, "COOKIE_SECRET is required"),
  BACKEND_DOMAIN: z.string().min(1),
  CLIENT_DOMAIN: z.string().min(1),
  FRONTEND_DOMAIN: z.string().min(1),

    // --- ADD THESE TWO LINES HERE ---
  BETTER_AUTH_SECRET: z.string().min(1, "Better Auth Secret is required"),
  BETTER_AUTH_BASE_URL: z.string().min(1, "Better Auth Base URL is required"),
  BREVO_SENDER_EMAIL: z.string().email("Invalid sender email").min(1, "Brevo Sender Email is required"),

  // Mark all these as optional so empty strings in .env don't crash the build
  GOOGLE_CLIENT_ID: z.string().optional().or(z.literal("")),
  GOOGLE_CLIENT_SECRET: z.string().optional().or(z.literal("")),
  CLOUDINARY_API_SECRET: z.string().optional().or(z.literal("")),
  CLOUDINARY_CLOUD_NAME: z.string().optional().or(z.literal("")),
  CLOUDINARY_API_KEY: z.string().optional().or(z.literal("")),
  STRIPE_SECRET: z.string().optional().or(z.literal("")),
  BREVO_API_KEY: z.string().optional().or(z.literal("")),
  BREAVO_NEWSLETTER_LIST_ID: z.string().optional().or(z.literal("")),
  UPSTASH_VECTOR_REST_URL: z.string().optional().or(z.literal("")),
  UPSTASH_VECTOR_REST_TOKEN: z.string().optional().or(z.literal("")),
  
  // Legacy fields from previous project
  MYSQL_CONNECTION_URL: z.string().optional().or(z.literal("")),
  SOUNDIIZ_API_KEY: z.string().optional(),
  DEEZER_APP_ID: z.string().optional(),
  DEEZER_SECRET_KEY: z.string().optional(),
});

// Use parse instead of safeParse if you want to see the error immediately 
// or stick with your current logic
const envSchema = schemaObject.safeParse(process.env);

if (!envSchema.success) {
  // This will now only trigger if the CORE REQUIRED fields are missing
  const message = `Invalid environment variables: ${JSON.stringify(
    envSchema.error.format(),
    null,
    4
  )}`;

  log.error(message);
  throw new Error(message);
}

export const env = envSchema.data;