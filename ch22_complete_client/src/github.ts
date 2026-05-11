import ky, {
  type KyInstance,
  type BeforeRequestHook,
  type AfterResponseHook,
} from 'ky';
import { z } from 'zod';
import 'dotenv/config';

// ---- Types ----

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

export const IssueSchema = z.object({
  id: z.number().int(),
  number: z.number().int(),
  title: z.string(),
  state: z.enum(['open', 'closed']),
  body: z.string().nullable(),
  created_at: z.coerce.date(),
});

export type Issue = z.infer<typeof IssueSchema>;

export interface GitHubClientOptions {
  token: string;
  baseUrl?: string;
  timeoutMs?: number;
  concurrency?: number;
  onRequest?: BeforeRequestHook;
  onResponse?: AfterResponseHook;
}

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  resetAt: Date;
}

export interface CacheEntry<T> {
  data: T;
  etag: string | null;
  storedAt: number;
}

export interface CreateIssueDto {
  title: string;
  body?: string;
  labels?: string[];
}

export interface ListIssuesOptions {
  state?: 'open' | 'closed' | 'all';
  per_page?: number;
  page?: number;
}

// ---- Client ----

export class GitHubClient {
  #http: KyInstance;
  #rateLimits: Map<string, RateLimitInfo> =
    new Map();
  #cache: Map<string, CacheEntry<unknown>> =
    new Map();

  constructor(options: GitHubClientOptions) {
    const {
      token,
      baseUrl = 'https://api.github.com',
      timeoutMs = 10_000,
      onRequest,
      onResponse,
    } = options;

    const rateLimitHook: AfterResponseHook = (
      _req, _opts, response,
    ) => {
      const limit = response.headers
        .get('x-ratelimit-limit');
      const remaining = response.headers
        .get('x-ratelimit-remaining');
      const reset = response.headers
        .get('x-ratelimit-reset');
      if (limit && remaining && reset) {
        this.#rateLimits.set('core', {
          limit: parseInt(limit, 10),
          remaining: parseInt(remaining, 10),
          resetAt: new Date(
            parseInt(reset, 10) * 1000,
          ),
        });
      }
      return response;
    };

    const afterResponse: AfterResponseHook[] = [
      rateLimitHook,
      ...(onResponse ? [onResponse] : []),
    ];

    this.#http = ky.create({
      prefixUrl: baseUrl,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      timeout: timeoutMs,
      throwHttpErrors: false,
      hooks: {
        beforeRequest: onRequest
          ? [onRequest] : [],
        afterResponse,
      },
    });
  }

  static fromToken(
    token: string,
    options: Omit<
      GitHubClientOptions, 'token'
    > = {},
  ): GitHubClient {
    return new GitHubClient({
      ...options, token,
    });
  }

  static fromEnv(
    options: Omit<
      GitHubClientOptions, 'token'
    > = {},
  ): GitHubClient {
    const token = process.env['GITHUB_TOKEN'];
    if (!token) {
      throw new Error(
        'GITHUB_TOKEN env var is required',
      );
    }
    return new GitHubClient({
      ...options, token,
    });
  }

  getRateLimits(): ReadonlyMap<
    string, RateLimitInfo
  > {
    return this.#rateLimits;
  }

  async #get<T>(
    path: string,
    schema: z.ZodType<T>,
  ): Promise<T> {
    const cached = this.#cache.get(path) as
      CacheEntry<T> | undefined;
    const headers: Record<string, string> = {};
    if (cached?.etag) {
      headers['If-None-Match'] = cached.etag;
    }

    const response = await this.#http.get(
      path, { headers },
    );

    if (response.status === 304 && cached) {
      return cached.data;
    }

    if (!response.ok) {
      throw new Error(
        `HTTP ${response.status}: ${path}`,
      );
    }

    const raw = await response.json<unknown>();
    const data = schema.parse(raw);
    this.#cache.set(path, {
      data,
      etag: response.headers.get('etag'),
      storedAt: Date.now(),
    });
    return data;
  }

  async #post<B, T>(
    path: string,
    body: B,
    schema: z.ZodType<T>,
  ): Promise<T> {
    const response = await this.#http.post(
      path, { json: body },
    );
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const raw = await response.json<unknown>();
    return schema.parse(raw);
  }

  getUser(
    login: string,
  ): Promise<GitHubUser> {
    return this.#get(
      `users/${login}`,
      GitHubUserSchema,
    );
  }

  async listIssues(
    owner: string,
    repo: string,
    options: ListIssuesOptions = {},
  ): Promise<Issue[]> {
    const params = new URLSearchParams();
    if (options.state) {
      params.set('state', options.state);
    }
    if (options.per_page) {
      params.set(
        'per_page',
        String(options.per_page),
      );
    }
    const qs = params.toString();
    const path =
      `repos/${owner}/${repo}/issues`
      + (qs ? `?${qs}` : '');
    const raw = await this.#get(
      path, z.array(IssueSchema),
    );
    return raw;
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

  async *issuePages(
    owner: string,
    repo: string,
    perPage = 30,
  ): AsyncGenerator<Issue, void, unknown> {
    let url: string | null =
      `https://api.github.com/repos/` +
      `${owner}/${repo}/issues` +
      `?per_page=${perPage}`;

    while (url !== null) {
      const resp: Response =
        await this.#http.get(
          url, { prefixUrl: '' },
        );
      if (!resp.ok) break;

      const raw: unknown = await resp.json();
      const items = z.array(IssueSchema)
        .parse(raw);
      for (const item of items) yield item;

      const link: string =
        resp.headers.get('link') ?? '';
      const nextMatch: RegExpMatchArray | null =
        link.match(
          /<([^>]+)>;\s*rel="next"/,
        );
      url = nextMatch?.[1] ?? null;
    }
  }
}
