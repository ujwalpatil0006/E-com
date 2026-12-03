import "server-only";

import { z } from "zod";

const optionalString = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().min(1).optional(),
);

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_URL: z.string().url().default("http://localhost:3000"),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  AUTH_SECRET: z.string().min(16, "AUTH_SECRET must be at least 16 characters"),
  AUTH_URL: optionalString,

  RAZORPAY_KEY_ID: optionalString,
  RAZORPAY_KEY_SECRET: optionalString,
  RAZORPAY_WEBHOOK_SECRET: optionalString,
  NEXT_PUBLIC_RAZORPAY_KEY_ID: optionalString,

  CLOUDINARY_CLOUD_NAME: optionalString,
  CLOUDINARY_API_KEY: optionalString,
  CLOUDINARY_API_SECRET: optionalString,

  RESEND_API_KEY: optionalString,
  EMAIL_FROM: z.string().default("VELORA <care@velora.shop>"),

  OPENAI_API_KEY: optionalString,
  OPENAI_MODEL: z.string().default("gpt-4o-mini"),

  PAYMENTS_MODE: z.enum(["live", "test", "mock"]).default("mock"),
  EMAIL_MODE: z.enum(["live", "mock"]).default("mock"),
  STORAGE_MODE: z.enum(["live", "mock"]).default("mock"),
  AI_MODE: z.enum(["live", "mock"]).default("mock"),
});

export type ServerEnv = z.infer<typeof envSchema>;

let cachedEnv: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (cachedEnv) return cachedEnv;

  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("\n");

    throw new Error(`Invalid server environment configuration:\n${issues}`);
  }

  cachedEnv = parsed.data;
  return cachedEnv;
}

export function isLiveService(
  service: "payments" | "email" | "storage" | "ai",
  env: ServerEnv = getServerEnv(),
): boolean {
  const mode = {
    payments: env.PAYMENTS_MODE,
    email: env.EMAIL_MODE,
    storage: env.STORAGE_MODE,
    ai: env.AI_MODE,
  }[service];

  return mode === "live" || mode === "test";
}
