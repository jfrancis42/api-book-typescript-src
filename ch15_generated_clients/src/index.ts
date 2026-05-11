import {
  createGitHubClient,
  getUser,
  listIssues,
} from './github.js';

const client = createGitHubClient(
  process.env['GITHUB_TOKEN'] ?? '',
);

const user = await getUser(client, 'octocat');
console.log(`Login: ${user.login}`);

const issues = await listIssues(
  client, 'microsoft', 'typescript',
);
console.log(`Open issues: ${issues.length}`);
