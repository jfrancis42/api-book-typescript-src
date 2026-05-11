import { describe, it, expect } from 'vitest';
import { HttpStatus } from './src/index.js';

describe('HttpStatus family classification', () => {
  it('classifies 200 as success', () => {
    const s = new HttpStatus(200);
    expect(s.family).toBe('success');
    expect(s.isSuccess).toBe(true);
  });

  it('classifies 201 as success', () => {
    const s = new HttpStatus(201);
    expect(s.family).toBe('success');
    expect(s.isSuccess).toBe(true);
  });

  it('classifies 204 as success', () => {
    const s = new HttpStatus(204);
    expect(s.family).toBe('success');
  });

  it('classifies 301 as redirect', () => {
    const s = new HttpStatus(301);
    expect(s.family).toBe('redirect');
    expect(s.isRedirect).toBe(true);
  });

  it('classifies 304 as redirect', () => {
    const s = new HttpStatus(304);
    expect(s.family).toBe('redirect');
  });

  it('classifies 400 as clientError', () => {
    const s = new HttpStatus(400);
    expect(s.family).toBe('clientError');
    expect(s.isClientError).toBe(true);
  });

  it('classifies 401 as clientError', () => {
    const s = new HttpStatus(401);
    expect(s.family).toBe('clientError');
  });

  it('classifies 404 as clientError', () => {
    const s = new HttpStatus(404);
    expect(s.family).toBe('clientError');
  });

  it('classifies 500 as serverError', () => {
    const s = new HttpStatus(500);
    expect(s.family).toBe('serverError');
    expect(s.isServerError).toBe(true);
  });

  it('classifies 503 as serverError', () => {
    const s = new HttpStatus(503);
    expect(s.family).toBe('serverError');
  });
});

describe('HttpStatus retryability', () => {
  it('200 is not retryable', () => {
    expect(new HttpStatus(200).isRetryable)
      .toBe(false);
  });

  it('429 is retryable', () => {
    expect(new HttpStatus(429).isRetryable)
      .toBe(true);
  });

  it('500 is retryable', () => {
    expect(new HttpStatus(500).isRetryable)
      .toBe(true);
  });

  it('404 is not retryable', () => {
    expect(new HttpStatus(404).isRetryable)
      .toBe(false);
  });
});

describe('HttpStatus.toString', () => {
  it('formats known status', () => {
    const s = new HttpStatus(200);
    expect(s.toString()).toBe('200 OK');
  });

  it('formats 404', () => {
    const s = new HttpStatus(404);
    expect(s.toString()).toBe('404 Not Found');
  });
});

describe('HttpStatus.lookup', () => {
  it('returns info for known code', () => {
    const info = new HttpStatus(201).lookup();
    expect(info?.name).toBe('Created');
  });

  it('returns undefined for unknown code', () => {
    const info = new HttpStatus(418).lookup();
    expect(info).toBeUndefined();
  });
});
