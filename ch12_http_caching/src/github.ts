import ky, { type KyInstance } from 'ky';
import { z } from 'zod';
import { ResponseCache } from './cache.js';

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
  #cache = new ResponseCache();

  constructor(token: string) {
    this.#http = ky.create({
      prefixUrl: 'https://api.github.com',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
      },
      throwHttpErrors: false,
    });
  }

  async #requestWithCache<T>(
    url: string,
    schema: z.ZodType<T>,
  ): Promise<T> {
    const cached = this.#cache.get<T>(url);
    const headers: Record<string, string> = {};

    if (cached?.etag) {
      headers['If-None-Match'] = cached.etag;
    }

    const response = await this.#http.get(url, {
      headers,
    });

    if (
      response.status === 304 &&
      cached !== null
    ) {
      return cached.data;
    }

    if (!response.ok) {
      throw new Error(
        `HTTP ${response.status}`,
      );
    }

    const raw = await response.json<unknown>();
    const data = schema.parse(raw);
    this.#cache.set(url, data, response.headers);
    return data;
  }

  getUser(login: string): Promise<GitHubUser> {
    return this.#requestWithCache(
      `users/${login}`,
      GitHubUserSchema,
    );
  }

  get cacheSize(): number {
    return this.#cache.size;
  }
}
