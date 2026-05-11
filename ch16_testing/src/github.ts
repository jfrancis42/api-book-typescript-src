import ky, { type KyInstance } from 'ky';
import { z } from 'zod';

const GitHubUserSchema = z.object({
  login: z.string(),
  id: z.number().int(),
  name: z.string().nullable(),
  public_repos: z.number().int(),
});

export type GitHubUser =
  z.infer<typeof GitHubUserSchema>;

const IssueSchema = z.object({
  id: z.number().int(),
  number: z.number().int(),
  title: z.string(),
  state: z.enum(['open', 'closed']),
  body: z.string().nullable(),
  created_at: z.coerce.date(),
});

export type Issue = z.infer<typeof IssueSchema>;

export interface IssueServicePort {
  getUser(login: string): Promise<GitHubUser>;
  listIssues(
    owner: string,
    repo: string,
  ): Promise<Issue[]>;
}

export class GitHubClient
  implements IssueServicePort {
  #http: KyInstance;

  constructor(token: string) {
    this.#http = ky.create({
      prefixUrl: 'https://api.github.com',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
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

  async listIssues(
    owner: string,
    repo: string,
  ): Promise<Issue[]> {
    const raw = await this.#http
      .get(`repos/${owner}/${repo}/issues`)
      .json<unknown>();
    return z.array(IssueSchema).parse(raw);
  }
}
