import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { GitHubClient } from './src/github.js';
import { ResponseCache } from './src/cache.js';

const mockUser = {
  login: 'octocat', id: 1,
  name: 'Octocat', public_repos: 8,
};

let callCount = 0;

const server = setupServer(
  http.get(
    'https://api.github.com/users/:login',
    ({ request }) => {
      callCount++;
      const ifNoneMatch = request.headers
        .get('if-none-match');
      if (ifNoneMatch === '"abc123"') {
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

beforeAll(() => server.listen());
afterEach(() => {
  server.resetHandlers();
  callCount = 0;
});
afterAll(() => server.close());

describe('ResponseCache', () => {
  it('stores and retrieves entries', () => {
    const cache = new ResponseCache();
    const headers = new Headers({
      etag: '"abc"',
    });
    cache.set('key', { value: 1 }, headers);
    const entry = cache.get('key');
    expect(entry?.data).toEqual({ value: 1 });
    expect(entry?.etag).toBe('"abc"');
  });
});

describe('GitHubClient caching', () => {
  it('populates cache on first request', async () => {
    const client = new GitHubClient('token');
    await client.getUser('octocat');
    expect(client.cacheSize).toBe(1);
  });

  it('sends If-None-Match on second request', async () => {
    const client = new GitHubClient('token');
    await client.getUser('octocat');
    await client.getUser('octocat');
    expect(callCount).toBe(2);
  });
});
