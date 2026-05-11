import { GitHubClient } from './github.js';

const client = new GitHubClient(
  process.env['GITHUB_TOKEN'] ?? 'demo',
);

const user = await client.getUser('octocat');
console.log(user.login);
