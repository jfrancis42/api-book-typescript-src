import { describe, it, expect } from 'vitest';
import {
  toUserId, toRepoId, toIssueNumber,
  toLogin, toShaHash,
  type UserId, type RepoId,
} from './src/brands.js';

describe('toUserId()', () => {
  it('creates branded UserId', () => {
    const id = toUserId(42);
    // TypeScript treats this as UserId, not number
    const n: number = id; // assignment ok
    expect(n).toBe(42);
  });

  it('throws for zero', () => {
    expect(() => toUserId(0)).toThrow(RangeError);
  });

  it('throws for negative', () => {
    expect(() => toUserId(-1)).toThrow(RangeError);
  });

  it('throws for non-integer', () => {
    expect(() => toUserId(1.5)).toThrow(RangeError);
  });
});

describe('toRepoId()', () => {
  it('creates valid RepoId', () => {
    const id = toRepoId(1);
    expect(id).toBe(1);
  });

  it('throws for invalid value', () => {
    expect(() => toRepoId(0)).toThrow(RangeError);
  });
});

describe('toIssueNumber()', () => {
  it('creates valid IssueNumber', () => {
    expect(toIssueNumber(1)).toBe(1);
    expect(toIssueNumber(9999)).toBe(9999);
  });
});

describe('toLogin()', () => {
  it('accepts valid logins', () => {
    expect(toLogin('octocat')).toBe('octocat');
    expect(toLogin('my-user')).toBe('my-user');
  });

  it('rejects login starting with hyphen', () => {
    expect(() => toLogin('-invalid')).toThrow(TypeError);
  });
});

describe('toShaHash()', () => {
  it('accepts 40-char hex', () => {
    const sha = toShaHash(
      'a'.repeat(40),
    );
    expect(sha).toHaveLength(40);
  });

  it('rejects non-hex', () => {
    expect(() =>
      toShaHash('z'.repeat(40)),
    ).toThrow(TypeError);
  });

  it('rejects wrong length', () => {
    expect(() =>
      toShaHash('abc123'),
    ).toThrow(TypeError);
  });
});

describe('Type safety (compile-time)', () => {
  it('branded types are distinct at runtime', () => {
    const userId = toUserId(1);
    const repoId = toRepoId(1);
    // Both are 1 at runtime
    expect(userId).toBe(repoId);
    // But TypeScript would reject: const x: UserId = repoId;
  });
});
