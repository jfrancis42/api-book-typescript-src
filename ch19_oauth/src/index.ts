import { MemoryTokenStore } from './token-store.js';

const store = new MemoryTokenStore();

await store.save({
  access_token: 'gho_example',
  token_type: 'bearer',
  scope: 'repo user',
});

const token = await store.load();
if (token) {
  console.log(
    `Token: ${token.access_token}`,
  );
  console.log(`Scope: ${token.scope}`);
}
