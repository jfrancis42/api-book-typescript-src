import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import {
  createGitHubClient,
  getUser,
  listIssues,
} from './src/github.js';

const mockUser = {
  login: 'octocat',
  id: 1,
  name: 'The Octocat',
  email: null,
  public_repos: 8,
  followers: 100,
  following: 9,
};

const mockIssue = {
  id: 1, number: 1,
  title: 'Test issue',
  state: 'open',
  body: null,
};

const server = setupServer(
  http.get(
    'https://api.github.com/users/:username',
    ({ params }) => {
      if (params['username'] === 'missing') {
        return HttpResponse.json(
          {
            message: 'Not Found',
            documentation_url:
              'https://docs.github.com',
          },
          { status: 404 },
        );
      }
      return HttpResponse.json(mockUser);
    },
  ),
  http.get(
    'https://api.github.com/repos/:owner/:repo/issues',
    () => HttpResponse.json([mockIssue]),
  ),
);

beforeAll(() => server.listen({
  onUnhandledRequest: 'error',
}));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('openapi-fetch typed client', () => {
  it('getUser returns typed response', async () => {
    const client = createGitHubClient(
      'test-token',
    );
    const user = await getUser(
      client, 'octocat',
    );
    expect(user.login).toBe('octocat');
    expect(user.public_repos).toBe(8);
  });

  it('listIssues returns typed array', async () => {
    const client = createGitHubClient(
      'test-token',
    );
    const issues = await listIssues(
      client, 'o', 'r',
    );
    expect(issues).toHaveLength(1);
    expect(issues[0]?.title).toBe('Test issue');
  });

  it('throws on 404 error response', async () => {
    const client = createGitHubClient(
      'test-token',
    );
    await expect(
      getUser(client, 'missing'),
    ).rejects.toThrow('Not Found');
  });
});
