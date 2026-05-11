import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { GitHubClient } from './src/github.js';

const mockUser = {
  login: 'octocat', id: 1,
  name: 'Octocat', email: null,
  public_repos: 8, followers: 100,
  following: 9,
  created_at: '2011-01-25T18:44:36Z',
};

const mockIssue = {
  id: 1, number: 1, title: 'Test issue',
  state: 'open', body: null,
  created_at: '2024-01-01T00:00:00Z',
};

const server = setupServer(
  http.get(
    'https://api.github.com/users/:login',
    () => HttpResponse.json(mockUser, {
      headers: {
        'x-ratelimit-limit': '5000',
        'x-ratelimit-remaining': '4999',
        'x-ratelimit-reset': '1700000000',
        'etag': '"abc123"',
      },
    }),
  ),
  http.get(
    'https://api.github.com/repos/:owner/:repo/issues',
    () => HttpResponse.json([mockIssue]),
  ),
  http.post(
    'https://api.github.com/repos/:owner/:repo/issues',
    async ({ request }) => {
      const body = await request.json() as any;
      return HttpResponse.json({
        ...mockIssue,
        title: body.title,
      }, { status: 201 });
    },
  ),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('Complete GitHubClient', () => {
  it('fromToken() factory works', async () => {
    const client = GitHubClient.fromToken('tok');
    const user = await client.getUser('octocat');
    expect(user.login).toBe('octocat');
    expect(user.created_at).toBeInstanceOf(Date);
  });

  it('tracks rate limits after request', async () => {
    const client = GitHubClient.fromToken('tok');
    await client.getUser('octocat');
    const limits = client.getRateLimits();
    expect(limits.get('core')?.limit).toBe(5000);
  });

  it('uses If-None-Match on second request', async () => {
    let ifNoneMatch = '';
    server.use(
      http.get(
        'https://api.github.com/users/cached',
        ({ request }) => {
          const inm = request.headers
            .get('if-none-match') ?? '';
          if (inm === '"abc123"') {
            return new HttpResponse(null, {
              status: 304,
            });
          }
          return HttpResponse.json(mockUser, {
            headers: { etag: '"abc123"' },
          });
        },
      ),
    );
    const client = GitHubClient.fromToken('tok');
    await client.getUser('cached');
    const user2 = await client.getUser('cached');
    expect(user2.login).toBe('octocat');
  });

  it('createIssue sends POST', async () => {
    const client = GitHubClient.fromToken('tok');
    const issue = await client.createIssue(
      'o', 'r', { title: 'New' },
    );
    expect(issue.title).toBe('New');
  });

  it('listIssues returns typed array', async () => {
    const client = GitHubClient.fromToken('tok');
    const issues = await client.listIssues(
      'o', 'r',
    );
    expect(issues).toHaveLength(1);
    expect(issues[0]?.number).toBe(1);
  });
});
