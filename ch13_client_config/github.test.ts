import { describe, it, expect, vi, beforeAll, afterAll, afterEach } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { GitHubClient } from './src/github.js';

const mockUser = {
  login: 'octocat', id: 1,
  name: 'Octocat', public_repos: 8,
};

const server = setupServer(
  http.get(
    'https://api.github.com/users/:login',
    () => HttpResponse.json(mockUser),
  ),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('GitHubClientOptions', () => {
  it('calls onRequest hook', async () => {
    const onRequest = vi.fn();
    const client = new GitHubClient({
      token: 'test',
      onRequest,
    });
    await client.getUser('octocat');
    expect(onRequest).toHaveBeenCalledTimes(1);
  });

  it('calls onResponse hook', async () => {
    const onResponse = vi.fn().mockImplementation(
      (_req, _opts, res) => res,
    );
    const client = new GitHubClient({
      token: 'test',
      onResponse,
    });
    await client.getUser('octocat');
    expect(onResponse).toHaveBeenCalledTimes(1);
  });

  it('fromToken() creates client', async () => {
    const client = GitHubClient.fromToken('tok');
    const user = await client.getUser('octocat');
    expect(user.login).toBe('octocat');
  });
});
