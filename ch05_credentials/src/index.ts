import { loadConfig } from './config.js';
import { GitHubClient } from './github.js';

const config = loadConfig();
const client = new GitHubClient(config);

const user = await client.getUser('octocat');
console.log(`Login: ${user.login}`);
console.log(`Repos: ${user.public_repos}`);
