import { describe, it, expect } from 'vitest';
import {
  parseVersion,
  Environment,
} from './src/index.js';

describe('parseVersion', () => {
  it('parses a plain semver string', () => {
    const v = parseVersion('22.11.0');
    expect(v.major).toBe(22);
    expect(v.minor).toBe(11);
    expect(v.patch).toBe(0);
  });

  it('strips leading v prefix', () => {
    const v = parseVersion('v22.3.1');
    expect(v.major).toBe(22);
    expect(v.raw).toBe('v22.3.1');
  });

  it('strips caret prefix', () => {
    const v = parseVersion('^5.7.2');
    expect(v.major).toBe(5);
  });
});

describe('Environment.getNodeVersion', () => {
  it('returns current Node.js version', () => {
    const v = Environment.getNodeVersion();
    expect(v.major).toBeGreaterThanOrEqual(22);
  });

  it('raw matches process.version', () => {
    const v = Environment.getNodeVersion();
    expect(v.raw).toBe(process.version);
  });
});

describe('Environment.check', () => {
  it('passes with current Node.js', () => {
    const result = Environment.check(22, 5);
    expect(result.node.major)
      .toBeGreaterThanOrEqual(22);
  });

  it('fails when Node requirement is too high', () => {
    const result = Environment.check(999, 5);
    expect(result.ok).toBe(false);
    expect(result.issues[0]).toMatch(/Node/);
  });

  it('reports all issues together', () => {
    const result = Environment.check(999, 999);
    expect(result.issues).toHaveLength(2);
    expect(result.ok).toBe(false);
  });
});
