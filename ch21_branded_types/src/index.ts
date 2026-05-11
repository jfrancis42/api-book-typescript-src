import {
  toUserId, toRepoId,
  toIssueNumber, toLogin,
} from './brands.js';

const userId = toUserId(42);
const repoId = toRepoId(7);
const issueNum = toIssueNumber(1);
const login = toLogin('octocat');

console.log(
  `User ${userId}, Repo ${repoId}, ` +
  `Issue #${issueNum}, Login: ${login}`,
);

try {
  toUserId(-1);
} catch (e) {
  console.log('Caught:', (e as Error).message);
}
