import { GitHubClient } from './github.js';

const client = new GitHubClient(
  process.env['GITHUB_TOKEN'] ?? 'demo',
);

const logins = [
  'octocat', 'torvalds', 'gvanrossum',
];

const users = await client.fetchUsers(
  logins, 3,
);
for (const u of users) {
  console.log(
    `${u.login}: ${u.public_repos} repos`,
  );
}
