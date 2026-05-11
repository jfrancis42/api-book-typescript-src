import { describe, it, expect, vi, beforeAll, afterAll, afterEach } from 'vitest';
import { http, HttpResponse } from 'msw';
import { GitHubClient, type IssueServicePort } from './src/github.js';
import { makeUser, makeIssue, makeServer } from './src/test-helpers.js';

const server = makeServer([]);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('Test fixtures', () => {
  it('makeUser creates user with defaults', () => {
    const user = makeUser();
    expect(user.login).toBe('octocat');
    expect(user.public_repos).toBe(8);
  });

  it('makeUser applies overrides', () => {
    const user = makeUser({ login: 'torvalds', public_repos: 200 });
    expect(user.login).toBe('torvalds');
    expect(user.public_repos).toBe(200);
  });

  it('makeIssue creates issue with defaults', () => {
    const issue = makeIssue();
    expect(issue.state).toBe('open');
    expect(issue.created_at).toBeInstanceOf(Date);
  });
});

describe('Typed mocks', () => {
  it('vi.fn() as mock service', async () => {
    const mockService: IssueServicePort = {
      getUser: vi.fn<
        (s: string) => Promise<ReturnType<typeof makeUser>>
      >().mockResolvedValue(
        makeUser({ login: 'mock-user' }),
      ),
      listIssues: vi.fn<
        (o: string, r: string) =>
          Promise<ReturnType<typeof makeIssue>[]>
      >().mockResolvedValue([
        makeIssue({ title: 'Mock issue' }),
      ]),
    };

    const user = await mockService.getUser('any');
    expect(user.login).toBe('mock-user');

    const issues = await mockService.listIssues(
      'o', 'r',
    );
    expect(issues[0]?.title).toBe('Mock issue');
  });
});

describe('MSW integration', () => {
  it('getUser returns user from server', async () => {
    const client = new GitHubClient('test-token');
    const user = await client.getUser('octocat');
    expect(user.login).toBe('octocat');
  });

  it('overrides handler for specific test', async () => {
    server.use(
      http.get(
        'https://api.github.com/users/:login',
        () => HttpResponse.json(
          makeUser({ login: 'override-user' }),
        ),
      ),
    );
    const client = new GitHubClient('test-token');
    const user = await client.getUser('any');
    expect(user.login).toBe('override-user');
  });
});
