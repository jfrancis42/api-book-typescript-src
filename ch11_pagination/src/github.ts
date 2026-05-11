import ky, { type KyInstance } from 'ky';
import { z } from 'zod';
import {
  parseLinkHeader, paginate,
} from './pagination.js';

const IssueSchema = z.object({
  id: z.number().int(),
  number: z.number().int(),
  title: z.string(),
  state: z.enum(['open', 'closed']),
});

export type Issue = z.infer<typeof IssueSchema>;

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

  async #fetchIssuePage(url: string): Promise<{
    items: Issue[];
    nextUrl: string | null;
  }> {
    const response = await this.#http.get(url, {
      prefixUrl: '',  // url is already absolute
    });
    const raw = await response.json<unknown>();
    const items = z.array(IssueSchema).parse(raw);
    const link = response.headers.get('link');
    const links = parseLinkHeader(link);
    return {
      items,
      nextUrl: links['next'] ?? null,
    };
  }

  issuePages(
    owner: string,
    repo: string,
    perPage = 30,
  ): AsyncGenerator<Issue, void, unknown> {
    const firstUrl =
      `https://api.github.com/repos/`
      + `${owner}/${repo}/issues`
      + `?per_page=${perPage}`;
    return paginate<Issue>(
      url => this.#fetchIssuePage(url),
      firstUrl,
    );
  }
}
