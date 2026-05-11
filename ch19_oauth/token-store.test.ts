import { describe, it, expect } from 'vitest';
import {
  MemoryTokenStore,
  OAuthTokenSchema,
  type OAuthToken,
} from './src/token-store.js';

const validToken: OAuthToken = {
  access_token: 'gho_test123',
  token_type: 'bearer',
  scope: 'repo user',
};

describe('OAuthTokenSchema', () => {
  it('validates valid token', () => {
    const result = OAuthTokenSchema.safeParse(validToken);
    expect(result.success).toBe(true);
  });

  it('requires access_token', () => {
    const result = OAuthTokenSchema.safeParse({
      token_type: 'bearer',
      scope: 'repo',
    });
    expect(result.success).toBe(false);
  });

  it('allows optional refresh_token', () => {
    const result = OAuthTokenSchema.safeParse({
      ...validToken,
      refresh_token: 'ghr_test',
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.refresh_token).toBe('ghr_test');
    }
  });
});

describe('MemoryTokenStore', () => {
  it('returns null before save', async () => {
    const store = new MemoryTokenStore();
    expect(await store.load()).toBeNull();
  });

  it('saves and loads token', async () => {
    const store = new MemoryTokenStore();
    await store.save(validToken);
    const token = await store.load();
    expect(token?.access_token).toBe('gho_test123');
    expect(token?.scope).toBe('repo user');
  });

  it('clears saved token', async () => {
    const store = new MemoryTokenStore();
    await store.save(validToken);
    await store.clear();
    expect(await store.load()).toBeNull();
  });
});
