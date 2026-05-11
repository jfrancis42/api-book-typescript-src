import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { GitHubClient } from './src/github.js';
import {
  NotFoundError, AuthError, ForbiddenError,
  RateLimitError, ServerError,
} from './src/errors.js';

const server = setupServer();
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const client = new GitHubClient('test-token');

function mockStatus(login: string, status: number, headers = {}) {
  server.use(
    http.get(
      `https://api.github.com/users/${login}`,
      () => HttpResponse.json(
        { message: 'Error' },
        { status, headers },
      ),
    ),
  );
}

describe('Error handling', () => {
  it('throws NotFoundError on 404', async () => {
    mockStatus('missing', 404);
    await expect(
      client.getUser('missing'),
    ).rejects.toThrow(NotFoundError);
  });

  it('throws AuthError on 401', async () => {
    mockStatus('auth', 401);
    await expect(
      client.getUser('auth'),
    ).rejects.toThrow(AuthError);
  });

  it('throws ForbiddenError on 403', async () => {
    mockStatus('forbidden', 403);
    await expect(
      client.getUser('forbidden'),
    ).rejects.toThrow(ForbiddenError);
  });

  it('throws RateLimitError on 429', async () => {
    const reset = String(
      Math.floor(Date.now() / 1000) + 3600,
    );
    mockStatus('ratelimit', 429, {
      'x-ratelimit-reset': reset,
    });
    const err = await client
      .getUser('ratelimit')
      .catch(e => e);
    expect(err).toBeInstanceOf(RateLimitError);
    expect(
      (err as RateLimitError).resetAt,
    ).toBeInstanceOf(Date);
  });

  it('throws ServerError on 500', async () => {
    mockStatus('servererr', 500);
    await expect(
      client.getUser('servererr'),
    ).rejects.toThrow(ServerError);
  });
});
