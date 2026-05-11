import { GitHubClient } from './github.js';

const client = new GitHubClient(
  process.env['GITHUB_TOKEN'] ?? 'demo',
);

let count = 0;
for await (const issue of
  client.issuePages('microsoft', 'typescript')) {
  console.log(`#${issue.number} ${issue.title}`);
  if (++count >= 10) break;
}
