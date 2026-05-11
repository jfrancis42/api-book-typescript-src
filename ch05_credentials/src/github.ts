import ky, { type KyInstance } from 'ky';
import { z } from 'zod';
import type { Config } from './config.js';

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

  constructor(config: Config) {
    this.#http = ky.create({
      prefixUrl: config.GITHUB_BASE_URL,
      headers: {
        Authorization:
          `Bearer ${config.GITHUB_TOKEN}`,
        Accept: 'application/vnd.github+json',
      },
      timeout: config.GITHUB_TIMEOUT_MS,
    });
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
