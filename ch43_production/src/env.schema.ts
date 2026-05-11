import { z } from 'zod';

export const EnvSchema = z.object({
  NODE_ENV: z.enum([
    'development',
    'test',
    'production',
  ]).default('development'),
  PORT: z.coerce.number()
    .int()
    .min(1)
    .max(65535)
    .default(3000),
  DATABASE_URL: z.string()
    .min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string()
    .min(32, 'JWT_SECRET must be at least 32 chars'),
});

export type Env = z.infer<typeof EnvSchema>;

export function validateEnv(
  config: Record<string, unknown>,
): Env {
  const result = EnvSchema.safeParse(config);
  if (!result.success) {
    throw new Error(
      `Invalid environment configuration:\n` +
      result.error.issues
        .map(i => `  ${i.path.join('.')}: ${i.message}`)
        .join('\n'),
    );
  }
  return result.data;
}
