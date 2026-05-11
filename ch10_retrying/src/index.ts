import { GitHubClient } from './github.js';

const client = new GitHubClient(
  process.env['GITHUB_TOKEN'] ?? 'demo',
  { maxAttempts: 5, baseDelayMs: 500 },
);

const user = await client.getUser('octocat');
console.log(`Login: ${user.login}`);
