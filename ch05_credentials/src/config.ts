import 'dotenv/config';
import { z } from 'zod';

const ConfigSchema = z.object({
  GITHUB_TOKEN: z.string().min(1, {
    message: 'GITHUB_TOKEN is required',
  }),
  GITHUB_BASE_URL: z
    .string()
    .url()
    .default('https://api.github.com'),
  GITHUB_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(10_000),
  LOG_LEVEL: z
    .enum(['debug', 'info', 'warn', 'error'])
    .default('info'),
});

export type Config = z.infer<typeof ConfigSchema>;

export function loadConfig(): Config {
  const result = ConfigSchema.safeParse(
    process.env,
  );
  if (!result.success) {
    const errors = result.error.issues
      .map(i => `  ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    throw new Error(
      `Configuration error:\n${errors}`,
    );
  }
  return result.data;
}
