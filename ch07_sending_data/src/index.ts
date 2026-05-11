import { GitHubClient } from './github.js';

const client = new GitHubClient(
  process.env['GITHUB_TOKEN'] ?? 'demo',
);

const issue = await client.createIssue(
  'octocat',
  'Hello-World',
  { title: 'New issue', body: 'Details' },
);
console.log(`Created issue #${issue.number}`);
