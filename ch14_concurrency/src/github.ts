import ky, { type KyInstance } from 'ky';
import { z } from 'zod';
import { fetchConcurrent } from './semaphore.js';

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

  async fetchUsers(
    logins: string[],
    concurrency = 5,
  ): Promise<GitHubUser[]> {
    const tasks = logins.map(login =>
      () => this.getUser(login),
    );
    const results = await fetchConcurrent(
      tasks,
      concurrency,
    );
    return results
      .filter(
        (r): r is PromiseFulfilledResult<GitHubUser> =>
          r.status === 'fulfilled',
      )
      .map(r => r.value);
  }
}
