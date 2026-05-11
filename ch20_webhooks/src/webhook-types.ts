import {
  createHmac, timingSafeEqual,
} from 'node:crypto';

export interface PushPayload {
  ref: string;
  commits: Array<{
    id: string;
    message: string;
    author: { name: string };
  }>;
  repository: { full_name: string };
}

export interface IssuesPayload {
  action: 'opened' | 'closed' | 'edited';
  issue: {
    number: number;
    title: string;
    state: 'open' | 'closed';
  };
  repository: { full_name: string };
}

export interface PullRequestPayload {
  action:
    | 'opened' | 'closed' | 'merged'
    | 'synchronize';
  number: number;
  pull_request: {
    title: string;
    state: 'open' | 'closed';
    merged: boolean;
  };
  repository: { full_name: string };
}

export type WebhookPayload =
  | { event: 'push'; data: PushPayload }
  | { event: 'issues'; data: IssuesPayload }
  | {
      event: 'pull_request';
      data: PullRequestPayload;
    };

export function verifyWebhookSignature(
  secret: string,
  rawBody: string,
  signature: string,
): boolean {
  const expected = `sha256=${
    createHmac('sha256', secret)
      .update(rawBody, 'utf8')
      .digest('hex')
  }`;

  if (signature.length !== expected.length) {
    return false;
  }

  return timingSafeEqual(
    Buffer.from(expected, 'utf8'),
    Buffer.from(signature, 'utf8'),
  );
}
