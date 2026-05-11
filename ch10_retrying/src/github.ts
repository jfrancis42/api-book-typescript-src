import ky, {
  type KyInstance, HTTPError,
} from 'ky';
import { z } from 'zod';
import {
  calculateDelay,
  DEFAULT_RETRY_CONFIG,
  type RetryConfig,
} from './retry.js';

const GitHubUserSchema = z.object({
  login: z.string(),
  id: z.number().int(),
  name: z.string().nullable(),
  public_repos: z.number().int(),
});

export type GitHubUser =
  z.infer<typeof GitHubUserSchema>;

export class GitHubClient {
  #http: KyInstance;
  #retry: RetryConfig;

  constructor(
    token: string,
    retry: Partial<RetryConfig> = {},
  ) {
    this.#retry = {
      ...DEFAULT_RETRY_CONFIG,
      ...retry,
    };
    this.#http = ky.create({
      prefixUrl: 'https://api.github.com',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
      },
      retry: 0, // we handle retries ourselves
    });
  }

  async #request<T>(
    fn: () => Promise<T>,
  ): Promise<T> {
    let attempt = 0;
    while (true) {
      attempt++;
      try {
        return await fn();
      } catch (error) {
        if (!(error instanceof HTTPError)) {
          throw error;
        }
        const status = error.response.status;
        if (
          attempt >= this.#retry.maxAttempts ||
          !this.#retry.shouldRetry(
            status, attempt,
          )
        ) {
          throw error;
        }
        const retryAfter = error.response
          .headers.get('retry-after');
        const retryAfterMs = retryAfter
          ? parseInt(retryAfter, 10) * 1000
          : undefined;
        const delay = calculateDelay(
          attempt,
          this.#retry,
          retryAfterMs,
        );
        await new Promise(r =>
          setTimeout(r, delay),
        );
      }
    }
  }

  getUser(login: string): Promise<GitHubUser> {
    return this.#request(async () => {
      const raw = await this.#http
        .get(`users/${login}`)
        .json<unknown>();
      return GitHubUserSchema.parse(raw);
    });
  }
}
