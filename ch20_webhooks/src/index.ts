import {
  verifyWebhookSignature,
  type WebhookPayload,
} from './webhook-types.js';

function handleWebhook(
  payload: WebhookPayload,
): void {
  switch (payload.event) {
    case 'push':
      console.log(
        `Push to ${payload.data.ref}`,
      );
      break;
    case 'issues':
      console.log(
        `Issue ${payload.data.action}: ` +
        `#${payload.data.issue.number}`,
      );
      break;
    case 'pull_request':
      console.log(
        `PR ${payload.data.action}: ` +
        `#${payload.data.number}`,
      );
      break;
  }
}

const secret = 'my-secret';
const body = '{"event":"push"}';
const sig = 'sha256=invalid';

if (verifyWebhookSignature(secret, body, sig)) {
  console.log('Signature valid');
} else {
  console.log('Signature invalid');
}
