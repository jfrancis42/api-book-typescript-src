import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { Semaphore, fetchConcurrent } from './src/semaphore.js';
import { GitHubClient } from './src/github.js';

describe('Semaphore', () => {
  it('enforces concurrency limit', async () => {
    const sem = new Semaphore(2);
    let maxConcurrent = 0;
    let concurrent = 0;

    const task = async () => {
      await sem.run(async () => {
        concurrent++;
        maxConcurrent = Math.max(
          maxConcurrent, concurrent,
        );
        await new Promise(r => setTimeout(r, 10));
        concurrent--;
      });
    };

    await Promise.all([
      task(), task(), task(), task(),
    ]);
    expect(maxConcurrent).toBeLessThanOrEqual(2);
  });

  it('throws for limit < 1', () => {
    expect(() => new Semaphore(0)).toThrow(
      RangeError,
    );
  });
});

const makeUser = (login: string) => ({
  login, id: 1, name: login, public_repos: 5,
});

const server = setupServer(
  http.get(
    'https://api.github.com/users/:login',
    ({ params }) =>
      HttpResponse.json(
        makeUser(params['login'] as string),
      ),
  ),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('fetchUsers()', () => {
  it('fetches multiple users concurrently', async () => {
    const client = new GitHubClient('token');
    const users = await client.fetchUsers([
      'octocat', 'torvalds',
    ]);
    expect(users).toHaveLength(2);
    const logins = users.map(u => u.login);
    expect(logins).toContain('octocat');
    expect(logins).toContain('torvalds');
  });
});
