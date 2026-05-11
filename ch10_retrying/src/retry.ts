export interface RetryConfig {
  maxAttempts: number;
  baseDelayMs: number;
  maxDelayMs: number;
  jitter: boolean;
  shouldRetry: (
    status: number,
    attempt: number,
  ) => boolean;
}

export const DEFAULT_RETRY_CONFIG = {
  maxAttempts: 3,
  baseDelayMs: 1000,
  maxDelayMs: 30_000,
  jitter: true,
  shouldRetry: (status: number) =>
    status === 429 ||
    status === 503 ||
    status >= 500,
} as const satisfies RetryConfig;

export function calculateDelay(
  attempt: number,
  config: RetryConfig,
  retryAfterMs?: number,
): number {
  if (retryAfterMs !== undefined) {
    return Math.min(
      retryAfterMs, config.maxDelayMs,
    );
  }

  const exponential = Math.min(
    config.baseDelayMs * 2 ** (attempt - 1),
    config.maxDelayMs,
  );

  if (!config.jitter) return exponential;

  // Full jitter: random between 0 and delay
  return Math.random() * exponential;
}
