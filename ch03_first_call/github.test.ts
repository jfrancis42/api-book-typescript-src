import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { GitHubClient } from './src/github.js';
import type { GitHubUser, GitHubRepo } from './src/github.js';

const mockUser: GitHubUser = {
  login: 'octocat',
  id: 1,
  name: 'The Octocat',
  email: 'octocat@github.com',
  public_repos: 8,
  followers: 100,
  following: 9,
};

const mockRepo: GitHubRepo = {
  id: 1296269,
  name: 'Hello-World',
  full_name: 'octocat/Hello-World',
  description: 'My first repository',
  private: false,
  stargazers_count: 80,
  language: 'TypeScript',
};

const server = setupServer(
  http.get(
    'https://api.github.com/users/:login',
    ({ params }) => {
      if (params['login'] === 'octocat') {
        return HttpResponse.json(mockUser);
      }
      return HttpResponse.json(
        { message: 'Not Found' },
        { status: 404 },
      );
    },
  ),
  http.get(
    'https://api.github.com/repos/:owner/:repo',
    () => HttpResponse.json(mockRepo),
  ),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const client = new GitHubClient('test-token');

describe('GitHubClient', () => {
  describe('getUser()', () => {
    it('returns typed user object', async () => {
      const user = await client.getUser('octocat');
      expect(user.login).toBe('octocat');
      expect(user.public_repos).toBe(8);
      expect(user.name).toBe('The Octocat');
    });

    it('passes Authorization header', async () => {
      let capturedAuth = '';
      server.use(
        http.get(
          'https://api.github.com/users/check',
          ({ request }) => {
            capturedAuth =
              request.headers.get('authorization')
              ?? '';
            return HttpResponse.json(mockUser);
          },
        ),
      );
      await client.getUser('check');
      expect(capturedAuth).toBe(
        'Bearer test-token',
      );
    });
  });

  describe('getRepo()', () => {
    it('returns typed repo object', async () => {
      const repo = await client.getRepo(
        'octocat',
        'Hello-World',
      );
      expect(repo.full_name).toBe(
        'octocat/Hello-World',
      );
      expect(repo.stargazers_count).toBe(80);
    });
  });
});
