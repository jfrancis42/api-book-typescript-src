import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { GitHubClient } from './src/github.js';
import { parseRateLimitHeaders } from './src/rate-limits.js';

const mockUser = {
  login: 'octocat', id: 1, name: 'Octocat',
  public_repos: 8,
};

const server = setupServer(
  http.get(
    'https://api.github.com/users/:login',
    () => HttpResponse.json(mockUser, {
      headers: {
        'x-ratelimit-limit': '5000',
        'x-ratelimit-remaining': '4999',
        'x-ratelimit-used': '1',
        'x-ratelimit-reset': '1700000000',
      },
    }),
  ),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('parseRateLimitHeaders()', () => {
  it('parses rate limit headers', () => {
    const headers = new Headers({
      'x-ratelimit-limit': '5000',
      'x-ratelimit-remaining': '4999',
      'x-ratelimit-used': '1',
      'x-ratelimit-reset': '1700000000',
    });
    const info = parseRateLimitHeaders(headers);
    expect(info).not.toBeNull();
    expect(info?.limit).toBe(5000);
    expect(info?.remaining).toBe(4999);
    expect(info?.resetAt).toBeInstanceOf(Date);
  });

  it('returns null when headers absent', () => {
    const info = parseRateLimitHeaders(
      new Headers(),
    );
    expect(info).toBeNull();
  });
});

describe('GitHubClient rate limit tracking', () => {
  it('records rate limits after request', async () => {
    const client = new GitHubClient('test-token');
    await client.getUser('octocat');
    const limits = client.getRateLimits();
    const core = limits.get('core');
    expect(core?.limit).toBe(5000);
    expect(core?.remaining).toBe(4999);
  });
});
