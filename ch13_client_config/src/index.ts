import { GitHubClient } from './github.js';

const requestLog: string[] = [];

const client = new GitHubClient({
  token: process.env['GITHUB_TOKEN'] ?? 'demo',
  timeoutMs: 5000,
  onRequest: (req) => {
    requestLog.push(
      `${req.method} ${req.url}`,
    );
  },
});

await client.getUser('octocat');
console.log('Requests made:', requestLog);
