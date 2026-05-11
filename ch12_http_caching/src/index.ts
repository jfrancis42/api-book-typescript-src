import { GitHubClient } from './github.js';

const client = new GitHubClient(
  process.env['GITHUB_TOKEN'] ?? 'demo',
);

const user1 = await client.getUser('octocat');
console.log(
  `First fetch: ${user1.login}`,
  `(cache size: ${client.cacheSize})`,
);

const user2 = await client.getUser('octocat');
console.log(
  `Second fetch: ${user2.login}`,
  `(cache size: ${client.cacheSize})`,
);
