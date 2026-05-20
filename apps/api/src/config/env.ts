import { z } from "zod";

const envSchema = z.object({
  API_PORT: z.coerce.number().int().positive().default(4000),
  WEB_ORIGIN: z.string().url().default("http://localhost:3000"),
  DATABASE_URL: z.string().optional(),
  REDIS_URL: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-4.1-mini"),
  RAKUTEN_APPLICATION_ID: z.string().optional(),
  RAKUTEN_ACCESS_KEY: z.string().optional(),
  RAKUTEN_AFFILIATE_ID: z.string().optional(),
  YAHOO_CLIENT_ID: z.string().optional(),
  YAHOO_AFFILIATE_ID: z.string().optional()
});

export type Env = z.infer<typeof envSchema>;

export const env = envSchema.parse(process.env);
