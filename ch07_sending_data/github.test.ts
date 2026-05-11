import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { setupServer } from 'msw/node';
import { http, HttpResponse } from 'msw';
import { GitHubClient } from './src/github.js';
import type { CreateIssueDto } from './src/github.js';

const makeIssue = (n: number) => ({
  id: n, number: n, title: `Issue ${n}`,
  state: 'open', body: null,
  created_at: '2024-01-01T00:00:00Z',
});

let capturedBody: unknown;

const server = setupServer(
  http.post(
    'https://api.github.com/repos/:owner/:repo/issues',
    async ({ request }) => {
      capturedBody = await request.json();
      return HttpResponse.json(makeIssue(1), { status: 201 });
    },
  ),
  http.patch(
    'https://api.github.com/repos/:owner/:repo/issues/:number',
    async ({ request }) => {
      capturedBody = await request.json();
      return HttpResponse.json(makeIssue(1));
    },
  ),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const client = new GitHubClient('test-token');

describe('createIssue()', () => {
  it('sends correct JSON body', async () => {
    const dto: CreateIssueDto = {
      title: 'New bug',
      body: 'Repro steps',
      labels: ['bug'],
    };
    await client.createIssue('o', 'r', dto);
    expect(capturedBody).toMatchObject({
      title: 'New bug',
      body: 'Repro steps',
      labels: ['bug'],
    });
  });

  it('returns typed Issue', async () => {
    const issue = await client.createIssue(
      'o', 'r', { title: 'Test' },
    );
    expect(issue.number).toBe(1);
    expect(issue.state).toBe('open');
    expect(issue.created_at).toBeInstanceOf(Date);
  });
});

describe('updateIssue()', () => {
  it('sends PATCH with partial body', async () => {
    await client.updateIssue('o', 'r', 1, {
      state: 'closed',
    });
    expect(capturedBody).toEqual({
      state: 'closed',
    });
  });
});
