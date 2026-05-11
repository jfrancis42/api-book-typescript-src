import { signPayload, verifySignature } from './hmac.js';

const secret = 'my-webhook-secret';
const body = JSON.stringify({
  event: 'push',
  ref: 'refs/heads/main',
});

const sig = `sha256=${signPayload(secret, body)}`;
console.log('Signature:', sig);

const valid = verifySignature(secret, body, sig);
console.log('Valid:', valid);
