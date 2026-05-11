import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { GitHubClient } from './src/github.js';
import { calculateDelay, DEFAULT_RETRY_CONFIG } from './src/retry.js';

vi.useFakeTimers();

const server = setupServer();
beforeAll(() => server.listen());
afterEach(() => {
  server.resetHandlers();
  vi.clearAllTimers();
});
afterAll(() => server.close());

const mockUser = {
  login: 'octocat', id: 1,
  name: 'Octocat', public_repos: 8,
};

describe('calculateDelay()', () => {
  it('doubles delay each attempt', () => {
    const config = {
      ...DEFAULT_RETRY_CONFIG,
      jitter: false,
    };
    expect(calculateDelay(1, config)).toBe(1000);
    expect(calculateDelay(2, config)).toBe(2000);
    expect(calculateDelay(3, config)).toBe(4000);
  });

  it('respects maxDelayMs', () => {
    const config = {
      ...DEFAULT_RETRY_CONFIG,
      jitter: false,
      maxDelayMs: 3000,
    };
    expect(calculateDelay(10, config)).toBe(3000);
  });

  it('uses Retry-After header value', () => {
    const config = {
      ...DEFAULT_RETRY_CONFIG,
      jitter: false,
      maxDelayMs: 60_000,
    };
    const delay = calculateDelay(
      1, config, 60_000,
    );
    expect(delay).toBe(60_000);
  });
});

describe('GitHubClient retry', () => {
  it('succeeds after transient 503', async () => {
    let callCount = 0;
    server.use(
      http.get(
        'https://api.github.com/users/:login',
        () => {
          callCount++;
          if (callCount < 3) {
            return HttpResponse.json(
              { message: 'unavailable' },
              { status: 503 },
            );
          }
          return HttpResponse.json(mockUser);
        },
      ),
    );

    const client = new GitHubClient(
      'test-token',
      { maxAttempts: 3, baseDelayMs: 0, jitter: false },
    );

    const promise = client.getUser('octocat');
    // Advance all pending timers
    await vi.runAllTimersAsync();
    const user = await promise;
    expect(user.login).toBe('octocat');
    expect(callCount).toBe(3);
  });
});
