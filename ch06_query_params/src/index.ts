import { GitHubClient } from './github.js';

const client = new GitHubClient(
  process.env['GITHUB_TOKEN'] ?? 'demo',
);

const issues = await client.listIssues(
  'microsoft',
  'typescript',
  { state: 'open', sort: 'updated', per_page: 5 },
);

for (const issue of issues) {
  console.log(`#${issue.number} ${issue.title}`);
}
