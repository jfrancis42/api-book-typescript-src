import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import type { GitHubUser, Issue } from './github.js';

export function makeUser(
  overrides: Partial<GitHubUser> = {},
): GitHubUser {
  return {
    login: 'octocat',
    id: 1,
    name: 'The Octocat',
    public_repos: 8,
    ...overrides,
  };
}

export function makeIssue(
  overrides: Partial<Issue> = {},
): Issue {
  return {
    id: 1,
    number: 1,
    title: 'Test issue',
    state: 'open',
    body: null,
    created_at: new Date('2024-01-01'),
    ...overrides,
  };
}

export function makeServer(
  handlers: Parameters<typeof setupServer>[0][],
) {
  return setupServer(
    http.get(
      'https://api.github.com/users/:login',
      ({ params }) =>
        HttpResponse.json(
          makeUser({ login: params['login'] as string }),
        ),
    ),
    http.get(
      'https://api.github.com/repos/:owner/:repo/issues',
      () => HttpResponse.json([makeIssue()]),
    ),
    ...handlers,
  );
}
