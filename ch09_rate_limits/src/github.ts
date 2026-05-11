import ky, {
  type KyInstance, type AfterResponseHook,
} from 'ky';
import { z } from 'zod';
import {
  parseRateLimitHeaders,
  type RateLimitInfo,
} from './rate-limits.js';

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
  #rateLimits: Map<string, RateLimitInfo> =
    new Map();

  constructor(token: string) {
    const afterResponse: AfterResponseHook = (
      _req, _opts, response,
    ) => {
      const info = parseRateLimitHeaders(
        response.headers,
      );
      if (info) {
        this.#rateLimits.set(
          info.resource, info,
        );
      }
      return response;
    };

    this.#http = ky.create({
      prefixUrl: 'https://api.github.com',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
      },
      hooks: {
        afterResponse: [afterResponse],
      },
    });
  }

  getRateLimits(): ReadonlyMap<
    string, RateLimitInfo
  > {
    return this.#rateLimits;
  }

  async getUser(
    login: string,
  ): Promise<GitHubUser> {
    const raw = await this.#http
      .get(`users/${login}`)
      .json<unknown>();
    return GitHubUserSchema.parse(raw);
  }
}
