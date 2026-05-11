import ky, {
  type KyInstance,
  type BeforeRequestHook,
  type AfterResponseHook,
  type BeforeErrorHook,
} from 'ky';
import { z } from 'zod';

const GitHubUserSchema = z.object({
  login: z.string(),
  id: z.number().int(),
  name: z.string().nullable(),
  public_repos: z.number().int(),
});

export type GitHubUser =
  z.infer<typeof GitHubUserSchema>;

export interface GitHubClientOptions {
  token: string;
  baseUrl?: string;
  timeoutMs?: number;
  onRequest?: BeforeRequestHook;
  onResponse?: AfterResponseHook;
  onError?: BeforeErrorHook;
}

export class GitHubClient {
  #http: KyInstance;

  constructor(options: GitHubClientOptions) {
    const {
      token,
      baseUrl = 'https://api.github.com',
      timeoutMs = 10_000,
      onRequest,
      onResponse,
      onError,
    } = options;

    this.#http = ky.create({
      prefixUrl: baseUrl,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      timeout: timeoutMs,
      hooks: {
        beforeRequest: onRequest
          ? [onRequest] : [],
        afterResponse: onResponse
          ? [onResponse] : [],
        beforeError: onError
          ? [onError] : [],
      },
    });
  }

  static fromToken(
    token: string,
  ): GitHubClient {
    return new GitHubClient({ token });
  }

  static fromEnv(): GitHubClient {
    const token = process.env['GITHUB_TOKEN'];
    if (!token) {
      throw new Error(
        'GITHUB_TOKEN env var is required',
      );
    }
    return new GitHubClient({ token });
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
