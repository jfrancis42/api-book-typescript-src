import createClient from 'openapi-fetch';
import type { paths } from './github-schema.js';

export function createGitHubClient(
  token: string,
  baseUrl = 'https://api.github.com',
) {
  return createClient<paths>({
    baseUrl,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });
}

export type GitHubClient =
  ReturnType<typeof createGitHubClient>;

// Derived response types from spec
export type GitHubUser =
  paths['/users/{username}']['get']['responses'][200]['content']['application/json'];

export type IssueList =
  paths['/repos/{owner}/{repo}/issues']['get']['responses'][200]['content']['application/json'];

export async function getUser(
  client: GitHubClient,
  username: string,
): Promise<GitHubUser> {
  const { data, error } =
    await client.GET('/users/{username}', {
      params: { path: { username } },
    });
  if (error) {
    const msg = 'message' in error
      ? (error as { message: string }).message
      : String(error);
    throw new Error(msg);
  }
  return data;
}

export async function listIssues(
  client: GitHubClient,
  owner: string,
  repo: string,
  state: 'open' | 'closed' | 'all' = 'open',
): Promise<IssueList> {
  const { data, error } =
    await client.GET(
      '/repos/{owner}/{repo}/issues',
      {
        params: {
          path: { owner, repo },
          query: { state, per_page: 30 },
        },
      },
    );
  if (error) {
    throw new Error(String(error));
  }
  return data;
}
