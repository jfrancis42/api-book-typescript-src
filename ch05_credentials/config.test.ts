import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { loadConfig } from './src/config.js';

const originalEnv = { ...process.env };

beforeEach(() => {
  // Reset env before each test
  Object.keys(process.env).forEach(k => {
    if (!(k in originalEnv)) {
      delete process.env[k];
    }
  });
  Object.assign(process.env, originalEnv);
});

afterEach(() => {
  Object.assign(process.env, originalEnv);
});

describe('loadConfig()', () => {
  it('loads valid config from env', () => {
    process.env['GITHUB_TOKEN'] = 'ghp_test123';
    const config = loadConfig();
    expect(config.GITHUB_TOKEN).toBe('ghp_test123');
    expect(config.GITHUB_BASE_URL).toBe(
      'https://api.github.com',
    );
    expect(config.GITHUB_TIMEOUT_MS).toBe(10_000);
    expect(config.LOG_LEVEL).toBe('info');
  });

  it('throws when GITHUB_TOKEN is missing', () => {
    delete process.env['GITHUB_TOKEN'];
    expect(() => loadConfig()).toThrow(
      'Configuration error',
    );
  });

  it('coerces GITHUB_TIMEOUT_MS to number', () => {
    process.env['GITHUB_TOKEN'] = 'ghp_test';
    process.env['GITHUB_TIMEOUT_MS'] = '5000';
    const config = loadConfig();
    expect(config.GITHUB_TIMEOUT_MS).toBe(5000);
    expect(typeof config.GITHUB_TIMEOUT_MS).toBe('number');
  });

  it('applies defaults when optional vars absent', () => {
    process.env['GITHUB_TOKEN'] = 'ghp_test';
    delete process.env['LOG_LEVEL'];
    const config = loadConfig();
    expect(config.LOG_LEVEL).toBe('info');
  });
});
