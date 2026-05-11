import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { parseLinkHeader } from './src/pagination.js';
import { GitHubClient } from './src/github.js';

describe('parseLinkHeader()', () => {
  it('parses next link', () => {
    const header =
      '<https://api.github.com/issues?page=2>; rel="next", '
      + '<https://api.github.com/issues?page=5>; rel="last"';
    const links = parseLinkHeader(header);
    expect(links['next']).toBe(
      'https://api.github.com/issues?page=2',
    );
    expect(links['last']).toBe(
      'https://api.github.com/issues?page=5',
    );
  });

  it('returns empty object for null header', () => {
    expect(parseLinkHeader(null)).toEqual({});
  });
});

const page1 = [
  { id: 1, number: 1, title: 'Issue 1', state: 'open' },
  { id: 2, number: 2, title: 'Issue 2', state: 'open' },
];
const page2 = [
  { id: 3, number: 3, title: 'Issue 3', state: 'closed' },
];

const server = setupServer(
  http.get(
    'https://api.github.com/repos/:owner/:repo/issues',
    ({ request }) => {
      const url = new URL(request.url);
      const page = url.searchParams.get('page');
      if (page === '2') {
        return HttpResponse.json(page2);
      }
      const nextLink =
        '<https://api.github.com/repos/o/r/issues?page=2>; rel="next"';
      return HttpResponse.json(page1, {
        headers: { link: nextLink },
      });
    },
  ),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('issuePages()', () => {
  it('yields all issues across pages', async () => {
    const client = new GitHubClient('test-token');
    const issues: unknown[] = [];
    for await (const issue of
      client.issuePages('o', 'r')) {
      issues.push(issue);
    }
    expect(issues).toHaveLength(3);
  });
});
