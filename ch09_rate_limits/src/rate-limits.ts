export interface RateLimitInfo {
  limit: number;
  remaining: number;
  used: number;
  resetAt: Date;
  resource: string;
}

export function parseRateLimitHeaders(
  headers: Headers,
  resource = 'core',
): RateLimitInfo | null {
  const limit = headers.get('x-ratelimit-limit');
  const remaining =
    headers.get('x-ratelimit-remaining');
  const used = headers.get('x-ratelimit-used');
  const reset = headers.get('x-ratelimit-reset');

  if (!limit || !remaining || !reset) {
    return null;
  }

  return {
    limit: parseInt(limit, 10),
    remaining: parseInt(remaining, 10),
    used: used ? parseInt(used, 10) : 0,
    resetAt: new Date(
      parseInt(reset, 10) * 1000,
    ),
    resource,
  };
}
