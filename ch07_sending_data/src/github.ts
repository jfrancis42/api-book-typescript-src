import ky, { type KyInstance } from 'ky';
import { z } from 'zod';

const IssueSchema = z.object({
  id: z.number().int(),
  number: z.number().int(),
  title: z.string(),
  state: z.enum(['open', 'closed']),
  body: z.string().nullable(),
  created_at: z.coerce.date(),
});

export type Issue = z.infer<typeof IssueSchema>;

export interface CreateIssueDto {
  title: string;
  body?: string;
  labels?: string[];
  assignees?: string[];
}

export interface UpdateIssueDto {
  title?: string;
  body?: string;
  state?: 'open' | 'closed';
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

  async #post<B, R>(
    path: string,
    body: B,
    schema: z.ZodType<R>,
  ): Promise<R> {
    const raw = await this.#http
      .post(path, { json: body })
      .json<unknown>();
    return schema.parse(raw);
  }

  async #patch<B, R>(
    path: string,
    body: B,
    schema: z.ZodType<R>,
  ): Promise<R> {
    const raw = await this.#http
      .patch(path, { json: body })
      .json<unknown>();
    return schema.parse(raw);
  }

  createIssue(
    owner: string,
    repo: string,
    dto: CreateIssueDto,
  ): Promise<Issue> {
    return this.#post(
      `repos/${owner}/${repo}/issues`,
      dto,
      IssueSchema,
    );
  }

  updateIssue(
    owner: string,
    repo: string,
    number: number,
    dto: UpdateIssueDto,
  ): Promise<Issue> {
    return this.#patch(
      `repos/${owner}/${repo}/issues/${number}`,
      dto,
      IssueSchema,
    );
  }
}
