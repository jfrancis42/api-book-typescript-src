import { GitHubClient } from './github.js';
import {
  NotFoundError, AuthError, RateLimitError,
} from './errors.js';

const client = new GitHubClient(
  process.env['GITHUB_TOKEN'] ?? 'demo',
);

try {
  const user = await client.getUser('octocat');
  console.log(`Login: ${user.login}`);
} catch (err) {
  if (err instanceof NotFoundError) {
    console.error('User not found');
  } else if (err instanceof AuthError) {
    console.error('Check your token');
  } else if (err instanceof RateLimitError) {
    console.error(
      `Rate limited. Reset: ${err.resetAt}`,
    );
  } else {
    throw err;
  }
}
