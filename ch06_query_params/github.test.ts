import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { GitHubClient } from './src/github.js';

const mockIssues = [
  {
    id: 1, number: 1, title: 'Bug report',
    state: 'open', body: null,
    created_at: '2024-01-01T00:00:00Z',
  },
  {
    id: 2, number: 2, title: 'Feature request',
    state: 'closed', body: 'Details here',
    created_at: '2024-01-02T00:00:00Z',
  },
];

let capturedUrl = '';

const server = setupServer(
  http.get(
    'https://api.github.com/repos/:owner/:repo/issues',
    ({ request }) => {
      capturedUrl = request.url;
      return HttpResponse.json(mockIssues);
    },
  ),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const client = new GitHubClient('test-token');

describe('listIssues()', () => {
  it('returns typed issue array', async () => {
    const issues = await client.listIssues(
      'octocat', 'repo',
    );
    expect(issues).toHaveLength(2);
    expect(issues[0]?.state).toBe('open');
    expect(issues[1]?.created_at).toBeInstanceOf(Date);
  });

  it('passes state param', async () => {
    await client.listIssues('o', 'r', {
      state: 'closed',
    });
    const url = new URL(capturedUrl);
    expect(url.searchParams.get('state')).toBe('closed');
  });

  it('passes labels as comma-separated string', async () => {
    await client.listIssues('o', 'r', {
      labels: ['bug', 'help wanted'],
    });
    const url = new URL(capturedUrl);
    expect(url.searchParams.get('labels')).toBe(
      'bug,help wanted',
    );
  });

  it('omits undefined params', async () => {
    await client.listIssues('o', 'r', {
      state: 'open',
    });
    const url = new URL(capturedUrl);
    expect(url.searchParams.has('sort')).toBe(false);
  });
});
