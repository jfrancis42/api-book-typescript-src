import { describe, it, expect } from 'vitest';
import { createHmac } from 'node:crypto';
import {
  verifyWebhookSignature,
  type WebhookPayload,
} from './src/webhook-types.js';

function makeSignature(
  secret: string,
  body: string,
): string {
  return `sha256=${
    createHmac('sha256', secret)
      .update(body, 'utf8')
      .digest('hex')
  }`;
}

describe('verifyWebhookSignature()', () => {
  it('returns true for valid signature', () => {
    const body = '{"event":"push"}';
    const secret = 'test-secret';
    const sig = makeSignature(secret, body);
    expect(
      verifyWebhookSignature(secret, body, sig),
    ).toBe(true);
  });

  it('returns false for tampered body', () => {
    const secret = 'test-secret';
    const sig = makeSignature(secret, 'original');
    expect(
      verifyWebhookSignature(
        secret, 'tampered', sig,
      ),
    ).toBe(false);
  });

  it('returns false for wrong secret', () => {
    const body = '{"event":"push"}';
    const sig = makeSignature('secret', body);
    expect(
      verifyWebhookSignature(
        'wrong', body, sig,
      ),
    ).toBe(false);
  });
});

describe('WebhookPayload discriminated union', () => {
  it('push payload has ref', () => {
    const payload: WebhookPayload = {
      event: 'push',
      data: {
        ref: 'refs/heads/main',
        commits: [],
        repository: { full_name: 'o/r' },
      },
    };
    expect(payload.data.ref).toBe(
      'refs/heads/main',
    );
  });

  it('issues payload has action', () => {
    const payload: WebhookPayload = {
      event: 'issues',
      data: {
        action: 'opened',
        issue: {
          number: 1,
          title: 'Bug',
          state: 'open',
        },
        repository: { full_name: 'o/r' },
      },
    };
    expect(payload.data.action).toBe('opened');
  });
});
