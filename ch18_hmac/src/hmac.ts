import {
  createHmac, timingSafeEqual,
} from 'node:crypto';

export function signPayload(
  secret: string,
  body: string,
): string {
  return createHmac('sha256', secret)
    .update(body, 'utf8')
    .digest('hex');
}

export function verifySignature(
  secret: string,
  body: string,
  signature: string,
): boolean {
  const expected = `sha256=${
    signPayload(secret, body)
  }`;

  if (signature.length !== expected.length) {
    return false;
  }

  return timingSafeEqual(
    Buffer.from(expected, 'utf8'),
    Buffer.from(signature, 'utf8'),
  );
}

export function base64urlEncode(
  data: string | Buffer,
): string {
  const buf = typeof data === 'string'
    ? Buffer.from(data, 'utf8')
    : data;
  return buf
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}
