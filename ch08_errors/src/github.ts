import ky, { type KyInstance, HTTPError } from 'ky';
import { z } from 'zod';
import { raiseForStatus } from './errors.js';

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

  constructor(token: string) {
    this.#http = ky.create({
      prefixUrl: 'https://api.github.com',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
      },
      throwHttpErrors: true,
      retry: 0,
    });
  }

  async getUser(
    login: string,
  ): Promise<GitHubUser> {
    try {
      const raw = await this.#http
        .get(`users/${login}`)
        .json<unknown>();
      return GitHubUserSchema.parse(raw);
    } catch (error) {
      if (error instanceof HTTPError) {
        await raiseForStatus(error);
      }
      throw error;
    }
  }
}
