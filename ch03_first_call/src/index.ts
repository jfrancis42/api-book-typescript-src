import { GitHubClient } from './github.js';

const token = process.env['GITHUB_TOKEN']
  ?? 'demo-token';
const client = new GitHubClient(token);

const user = await client.getUser('octocat');
console.log(`Name: ${user.name}`);
console.log(`Repos: ${user.public_repos}`);
console.log(`Followers: ${user.followers}`);
