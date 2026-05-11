import ky, { type KyInstance } from 'ky';
import { z } from 'zod';

export const IssueSchema = z.object({
  id: z.number().int(),
  number: z.number().int(),
  title: z.string(),
  state: z.enum(['open', 'closed']),
  body: z.string().nullable(),
  created_at: z.coerce.date(),
});

export type Issue = z.infer<typeof IssueSchema>;
export type IssueState = 'open' | 'closed' | 'all';
export type IssueSort =
  | 'created' | 'updated' | 'comments';

export interface ListIssuesOptions {
  state?: IssueState;
  sort?: IssueSort;
  direction?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
  labels?: string[];
}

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

  #toParams(
    opts: Record<string, unknown>,
  ): URLSearchParams {
    const params = new URLSearchParams();
    for (const [key, value] of
      Object.entries(opts)) {
      if (value === undefined || value === null) {
        continue;
      }
      if (Array.isArray(value)) {
        params.set(key, value.join(','));
      } else {
        params.set(key, String(value));
      }
    }
    return params;
  }

  async listIssues(
    owner: string,
    repo: string,
    options: ListIssuesOptions = {},
  ): Promise<Issue[]> {
    const searchParams =
      this.#toParams(options as
        Record<string, unknown>);
    const raw = await this.#http
      .get(
        `repos/${owner}/${repo}/issues`,
        { searchParams },
      )
      .json<unknown>();
    return z.array(IssueSchema).parse(raw);
  }
}
