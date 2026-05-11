import { GitHubClient } from './github.js';

const client = GitHubClient.fromToken(
  process.env['GITHUB_TOKEN'] ?? 'demo',
);

// Typed user fetch
const user = await client.getUser('octocat');
console.log(
  `${user.login} (${user.public_repos} repos)`,
);

// Typed issue creation
const issue = await client.createIssue(
  'octocat', 'Hello-World',
  { title: 'Demo issue' },
);
console.log(`Created issue #${issue.number}`);

// Paginated issues
let count = 0;
for await (const i of
  client.issuePages('octocat', 'Hello-World')) {
  console.log(`#${i.number}: ${i.title}`);
  if (++count >= 5) break;
}

// Rate limit info
const limits = client.getRateLimits();
const core = limits.get('core');
if (core) {
  console.log(
    `Rate limit: ${core.remaining}/${core.limit}`,
  );
}
