import ky, { type KyInstance } from 'ky';
import { z } from 'zod';

export const GitHubUserSchema = z.object({
  login: z.string(),
  id: z.number().int(),
  name: z.string().nullable(),
  email: z.string().nullable(),
  public_repos: z.number().int(),
  followers: z.number().int(),
  following: z.number().int(),
  created_at: z.coerce.date(),
});

export type GitHubUser =
  z.infer<typeof GitHubUserSchema>;

export const GitHubRepoSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  full_name: z.string(),
  description: z.string().nullable(),
  private: z.boolean(),
  stargazers_count: z.number().int(),
  language: z.string().nullable(),
  pushed_at: z.coerce.date().nullable(),
});

export type GitHubRepo =
  z.infer<typeof GitHubRepoSchema>;

export class GitHubClient {
  #http: KyInstance;

  constructor(token: string) {
    this.#http = ky.create({
      prefixUrl: 'https://api.github.com',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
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

  async getRepo(
    owner: string,
    repo: string,
  ): Promise<GitHubRepo> {
    const raw = await this.#http
      .get(`repos/${owner}/${repo}`)
      .json<unknown>();
    return GitHubRepoSchema.parse(raw);
  }
}
