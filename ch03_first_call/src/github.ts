import ky, { type KyInstance } from 'ky';

export interface GitHubUser {
  login: string;
  id: number;
  name: string | null;
  email: string | null;
  public_repos: number;
  followers: number;
  following: number;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  private: boolean;
  stargazers_count: number;
  language: string | null;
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

  getUser(login: string): Promise<GitHubUser> {
    return this.#http
      .get(`users/${login}`)
      .json<GitHubUser>();
  }

  getRepo(
    owner: string,
    repo: string,
  ): Promise<GitHubRepo> {
    return this.#http
      .get(`repos/${owner}/${repo}`)
      .json<GitHubRepo>();
  }
}
