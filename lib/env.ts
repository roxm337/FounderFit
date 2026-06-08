import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z.string().default("file:./dev.db"),
  OPENAI_API_KEY: z.string().default(""),
  OPENAI_MODEL: z.string().default("gpt-4.1-mini"),
  SYNC_DEFAULT_LIMIT: z.coerce.number().int().min(1).max(100).default(25),
});

export type FounderFitEnv = z.infer<typeof envSchema>;

export function loadEnv(
  environment: NodeJS.ProcessEnv = process.env,
): FounderFitEnv {
  return envSchema.parse(environment);
}
