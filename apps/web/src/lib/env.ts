import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  XAI_API_KEY: z.string().min(1),
  XAI_MODEL: z.string().default("grok-4-1-fast-reasoning"),
  APP_URL: z.string().default("http://localhost:3000"),
  UPLOAD_DIR: z.string().default("/app/data/uploads"),
  EXPORT_DIR: z.string().default("/app/data/exports"),
  MAX_COMPARE_RETRIES: z.coerce.number().int().positive().default(3)
});

export type AppEnv = z.infer<typeof envSchema>;

let cachedEnv: AppEnv | null = null;

export const getEnv = (): AppEnv => {
  if (cachedEnv) {
    return cachedEnv;
  }

  cachedEnv = envSchema.parse({
    DATABASE_URL: process.env.DATABASE_URL,
    REDIS_URL: process.env.REDIS_URL,
    XAI_API_KEY: process.env.XAI_API_KEY,
    XAI_MODEL: process.env.XAI_MODEL,
    APP_URL: process.env.APP_URL,
    UPLOAD_DIR: process.env.UPLOAD_DIR,
    EXPORT_DIR: process.env.EXPORT_DIR,
    MAX_COMPARE_RETRIES: process.env.MAX_COMPARE_RETRIES
  });

  return cachedEnv;
};
