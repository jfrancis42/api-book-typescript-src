import { describe, it, expect } from 'vitest';
import {
  signPayload,
  verifySignature,
  base64urlEncode,
} from './src/hmac.js';

describe('signPayload()', () => {
  it('returns consistent hex signature', () => {
    const sig1 = signPayload('secret', 'body');
    const sig2 = signPayload('secret', 'body');
    expect(sig1).toBe(sig2);
    expect(sig1).toMatch(/^[0-9a-f]{64}$/);
  });

  it('differs for different secrets', () => {
    const sig1 = signPayload('secret1', 'body');
    const sig2 = signPayload('secret2', 'body');
    expect(sig1).not.toBe(sig2);
  });

  it('differs for different bodies', () => {
    const sig1 = signPayload('secret', 'body1');
    const sig2 = signPayload('secret', 'body2');
    expect(sig1).not.toBe(sig2);
  });
});

describe('verifySignature()', () => {
  it('returns true for valid signature', () => {
    const body = '{"event":"push"}';
    const secret = 'test-secret';
    const sig = `sha256=${signPayload(secret, body)}`;
    expect(
      verifySignature(secret, body, sig),
    ).toBe(true);
  });

  it('returns false for tampered body', () => {
    const secret = 'test-secret';
    const sig = `sha256=${signPayload(secret, 'original')}`;
    expect(
      verifySignature(secret, 'tampered', sig),
    ).toBe(false);
  });

  it('returns false for wrong secret', () => {
    const body = '{"event":"push"}';
    const sig = `sha256=${signPayload('real-secret', body)}`;
    expect(
      verifySignature('wrong-secret', body, sig),
    ).toBe(false);
  });
});

describe('base64urlEncode()', () => {
  it('removes padding', () => {
    const encoded = base64urlEncode('hello');
    expect(encoded).not.toContain('=');
  });

  it('replaces + with -', () => {
    // Find a string that produces + in base64
    const encoded = base64urlEncode(
      Buffer.from([0xfb, 0xff]),
    );
    expect(encoded).not.toContain('+');
    expect(encoded).not.toContain('/');
  });
});
