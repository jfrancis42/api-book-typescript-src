import { Injectable } from '@nestjs/common';
import {
  createHmac,
  timingSafeEqual,
} from 'node:crypto';

export type WebhookEventType =
  | 'repository.created'
  | 'repository.deleted'
  | 'issue.opened'
  | 'issue.closed';

export interface WebhookPayload<
  T extends WebhookEventType = WebhookEventType,
> {
  id: string;
  event: T;
  timestamp: string;
  data: Record<string, unknown>;
}

export interface WebhookSubscriber {
  url: string;
  secret: string;
  events: WebhookEventType[];
}

@Injectable()
export class WebhookService {
  readonly #subscribers: WebhookSubscriber[] =
    [];

  subscribe(sub: WebhookSubscriber): void {
    this.#subscribers.push(sub);
  }

  signPayload(
    secret: string,
    body: string,
  ): string {
    return createHmac('sha256', secret)
      .update(body)
      .digest('hex');
  }

  verifySignature(
    secret: string,
    body: string,
    signature: string,
  ): boolean {
    const expected = this.signPayload(
      secret, body,
    );
    const expectedBuf = Buffer.from(expected);
    const sigBuf = Buffer.from(signature);
    if (expectedBuf.length !== sigBuf.length) {
      return false;
    }
    return timingSafeEqual(expectedBuf, sigBuf);
  }

  buildDelivery(
    event: WebhookEventType,
    data: Record<string, unknown>,
    secret: string,
  ): {
    payload: WebhookPayload;
    signature: string;
    headers: Record<string, string>;
  } {
    const payload: WebhookPayload = {
      id: `wh_${Date.now()}`,
      event,
      timestamp: new Date().toISOString(),
      data,
    };
    const body = JSON.stringify(payload);
    const signature = this.signPayload(
      secret, body,
    );
    return {
      payload,
      signature,
      headers: {
        'x-webhook-signature': signature,
        'x-webhook-event': event,
        'content-type': 'application/json',
      },
    };
  }

  getSubscribers(
    event: WebhookEventType,
  ): WebhookSubscriber[] {
    return this.#subscribers.filter(
      s => s.events.includes(event),
    );
  }
}
