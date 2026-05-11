import { GitHubClient } from './github.js';

const token = process.env['GITHUB_TOKEN']
  ?? 'demo-token';
const client = new GitHubClient(token);

const user = await client.getUser('octocat');
// created_at is a real Date object
console.log(
  `Joined: ${user.created_at.getFullYear()}`,
);
