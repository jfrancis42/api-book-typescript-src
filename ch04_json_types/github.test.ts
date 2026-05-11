import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { GitHubClient, GitHubUserSchema } from './src/github.js';

const rawUser = {
  login: 'octocat',
  id: 1,
  name: 'The Octocat',
  email: null,
  public_repos: 8,
  followers: 100,
  following: 9,
  created_at: '2011-01-25T18:44:36Z',
};

const server = setupServer(
  http.get(
    'https://api.github.com/users/:login',
    () => HttpResponse.json(rawUser),
  ),
  http.get(
    'https://api.github.com/repos/:owner/:repo',
    () => HttpResponse.json({
      id: 1,
      name: 'Hello-World',
      full_name: 'octocat/Hello-World',
      description: null,
      private: false,
      stargazers_count: 80,
      language: null,
      pushed_at: null,
    }),
  ),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const client = new GitHubClient('test-token');

describe('Zod schema parsing', () => {
  it('parses ISO date string to Date', async () => {
    const user = await client.getUser('octocat');
    expect(user.created_at).toBeInstanceOf(Date);
    expect(user.created_at.getFullYear()).toBe(2011);
  });

  it('derives TypeScript type from schema', () => {
    const result = GitHubUserSchema.safeParse(rawUser);
    expect(result.success).toBe(true);
    if (result.success) {
      // TypeScript knows these are the right types
      const login: string = result.data.login;
      const createdAt: Date = result.data.created_at;
      expect(login).toBe('octocat');
      expect(createdAt).toBeInstanceOf(Date);
    }
  });

  it('rejects invalid data', () => {
    const result = GitHubUserSchema.safeParse({
      login: 123, // should be string
    });
    expect(result.success).toBe(false);
  });
});
