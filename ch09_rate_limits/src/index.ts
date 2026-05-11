import { GitHubClient } from './github.js';

const client = new GitHubClient(
  process.env['GITHUB_TOKEN'] ?? 'demo',
);

await client.getUser('octocat');

const limits = client.getRateLimits();
const core = limits.get('core');
if (core) {
  console.log(
    `Rate limit: ${core.remaining}/${core.limit}`,
  );
  console.log(`Resets: ${core.resetAt}`);
}
