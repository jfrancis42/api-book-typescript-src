import { HTTPError } from 'ky';

export class ApiError extends Error {
  readonly status: number;
  readonly url: string;

  constructor(
    message: string,
    status: number,
    url: string,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.url = url;
  }
}

export class NotFoundError extends ApiError {
  constructor(url: string) {
    super('Resource not found', 404, url);
    this.name = 'NotFoundError';
  }
}

export class AuthError extends ApiError {
  constructor(url: string) {
    super('Authentication required', 401, url);
    this.name = 'AuthError';
  }
}

export class ForbiddenError extends ApiError {
  constructor(url: string) {
    super('Access forbidden', 403, url);
    this.name = 'ForbiddenError';
  }
}

export class RateLimitError extends ApiError {
  readonly resetAt: Date | null;

  constructor(url: string, resetAt: Date | null) {
    super('Rate limit exceeded', 429, url);
    this.name = 'RateLimitError';
    this.resetAt = resetAt;
  }
}

export class ServerError extends ApiError {
  constructor(status: number, url: string) {
    super(
      `Server error: ${status}`,
      status,
      url,
    );
    this.name = 'ServerError';
  }
}

export class NetworkError extends Error {
  readonly cause: unknown;

  constructor(cause: unknown) {
    super('Network request failed');
    this.name = 'NetworkError';
    this.cause = cause;
  }
}

export async function raiseForStatus(
  error: unknown,
): Promise<never> {
  if (error instanceof HTTPError) {
    const url = error.response.url;
    const status = error.response.status;

    switch (status) {
      case 401:
        throw new AuthError(url);
      case 403:
        throw new ForbiddenError(url);
      case 404:
        throw new NotFoundError(url);
      case 429: {
        const reset = error.response.headers
          .get('x-ratelimit-reset');
        const resetAt = reset
          ? new Date(Number(reset) * 1000)
          : null;
        throw new RateLimitError(url, resetAt);
      }
      default:
        if (status >= 500) {
          throw new ServerError(status, url);
        }
        throw new ApiError(
          `HTTP ${status}`, status, url,
        );
    }
  }

  if (error instanceof TypeError) {
    throw new NetworkError(error);
  }

  throw error;
}
