import 'reflect-metadata';
import {
  validateEnv,
} from './src/env.schema';

describe('Environment validation', () => {
  it('accepts valid minimal env', () => {
    const env = validateEnv({
      DATABASE_URL: 'file:./test.db',
      JWT_SECRET: 'a'.repeat(32),
    });
    expect(env.NODE_ENV).toBe('development');
    expect(env.PORT).toBe(3000);
  });

  it('accepts production env', () => {
    const env = validateEnv({
      NODE_ENV: 'production',
      PORT: '8080',
      DATABASE_URL: 'postgresql://localhost/db',
      JWT_SECRET: 'b'.repeat(40),
    });
    expect(env.NODE_ENV).toBe('production');
    expect(env.PORT).toBe(8080);
  });

  it('coerces PORT to number', () => {
    const env = validateEnv({
      DATABASE_URL: 'file:./test.db',
      JWT_SECRET: 'c'.repeat(32),
      PORT: '4000',
    });
    expect(env.PORT).toBe(4000);
    expect(typeof env.PORT).toBe('number');
  });

  it('throws when DATABASE_URL is missing', () => {
    expect(() => validateEnv({
      JWT_SECRET: 'd'.repeat(32),
    })).toThrow();
  });

  it('throws when JWT_SECRET is too short', () => {
    expect(() => validateEnv({
      DATABASE_URL: 'file:./test.db',
      JWT_SECRET: 'too-short',
    })).toThrow('32 chars');
  });

  it('throws with invalid NODE_ENV', () => {
    expect(() => validateEnv({
      DATABASE_URL: 'file:./test.db',
      JWT_SECRET: 'e'.repeat(32),
      NODE_ENV: 'staging',
    })).toThrow();
  });
});
