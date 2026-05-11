import { describe, it, expect } from 'vitest';
import {
  RestMethod,
  isSafeMethod,
  isIdempotentMethod,
  isRetryableMethod,
  describeOperation,
} from './src/index.js';

describe('Safe methods', () => {
  it('GET is safe', () => {
    expect(RestMethod.GET.safe).toBe(true);
    expect(isSafeMethod('GET')).toBe(true);
  });

  it('HEAD is safe', () => {
    expect(RestMethod.HEAD.safe).toBe(true);
    expect(isSafeMethod('HEAD')).toBe(true);
  });

  it('OPTIONS is safe', () => {
    expect(isSafeMethod('OPTIONS')).toBe(true);
  });

  it('POST is not safe', () => {
    expect(RestMethod.POST.safe).toBe(false);
    expect(isSafeMethod('POST')).toBe(false);
  });

  it('PUT is not safe', () => {
    expect(isSafeMethod('PUT')).toBe(false);
  });

  it('PATCH is not safe', () => {
    expect(isSafeMethod('PATCH')).toBe(false);
  });

  it('DELETE is not safe', () => {
    expect(isSafeMethod('DELETE')).toBe(false);
  });
});

describe('Idempotent methods', () => {
  it('GET is idempotent', () => {
    expect(isIdempotentMethod('GET')).toBe(true);
  });

  it('PUT is idempotent', () => {
    expect(RestMethod.PUT.idempotent).toBe(true);
    expect(isIdempotentMethod('PUT')).toBe(true);
  });

  it('DELETE is idempotent', () => {
    expect(isIdempotentMethod('DELETE'))
      .toBe(true);
  });

  it('POST is not idempotent', () => {
    expect(isIdempotentMethod('POST')).toBe(false);
  });

  it('PATCH is not idempotent', () => {
    expect(RestMethod.PATCH.idempotent)
      .toBe(false);
    expect(isIdempotentMethod('PATCH'))
      .toBe(false);
  });
});

describe('Retryable methods', () => {
  it('GET is retryable', () => {
    expect(isRetryableMethod('GET')).toBe(true);
  });

  it('PUT is retryable', () => {
    expect(isRetryableMethod('PUT')).toBe(true);
  });

  it('DELETE is retryable', () => {
    expect(isRetryableMethod('DELETE')).toBe(true);
  });

  it('POST is not retryable', () => {
    expect(isRetryableMethod('POST')).toBe(false);
  });

  it('PATCH is not retryable', () => {
    expect(isRetryableMethod('PATCH')).toBe(false);
  });
});

describe('CRUD mapping', () => {
  it('GET maps to read', () => {
    expect(RestMethod.GET.crud).toBe('read');
  });

  it('POST maps to create', () => {
    expect(RestMethod.POST.crud).toBe('create');
  });

  it('PUT maps to update', () => {
    expect(RestMethod.PUT.crud).toBe('update');
  });

  it('PATCH maps to update', () => {
    expect(RestMethod.PATCH.crud).toBe('update');
  });

  it('DELETE maps to delete', () => {
    expect(RestMethod.DELETE.crud)
      .toBe('delete');
  });
});

describe('describeOperation', () => {
  it('formats GET request', () => {
    const d = describeOperation(
      'GET', '/users/42',
    );
    expect(d).toBe('GET /users/42 [read]');
  });

  it('formats POST request', () => {
    const d = describeOperation(
      'POST', '/repos',
    );
    expect(d).toBe('POST /repos [create]');
  });
});
