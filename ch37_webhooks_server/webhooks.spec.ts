import 'reflect-metadata';
import { Test, TestingModule } from
  '@nestjs/testing';
import { WebhookService } from
  './src/webhook.service';
import { AppModule } from './src/app.module';

describe('WebhookService', () => {
  let service: WebhookService;
  let moduleRef: TestingModule;

  beforeAll(async () => {
    moduleRef = await Test
      .createTestingModule({
        imports: [AppModule],
      })
      .compile();
    service = moduleRef.get<WebhookService>(
      WebhookService,
    );
  });

  afterAll(async () => {
    await moduleRef.close();
  });

  const secret = 'webhook-secret';

  it('buildDelivery creates HMAC signature', () => {
    const delivery = service.buildDelivery(
      'repository.created',
      { name: 'new-repo' },
      secret,
    );
    expect(delivery.signature).toHaveLength(64);
    expect(delivery.headers['x-webhook-signature'])
      .toBe(delivery.signature);
  });

  it('verifySignature accepts valid sig', () => {
    const body = JSON.stringify({ test: 1 });
    const sig = service.signPayload(secret, body);
    expect(
      service.verifySignature(secret, body, sig),
    ).toBe(true);
  });

  it('verifySignature rejects wrong sig', () => {
    const body = JSON.stringify({ test: 1 });
    const badSig = 'a'.repeat(64);
    expect(
      service.verifySignature(secret, body, badSig),
    ).toBe(false);
  });

  it('payload has correct event field', () => {
    const delivery = service.buildDelivery(
      'issue.opened',
      { number: 42 },
      secret,
    );
    expect(delivery.payload.event)
      .toBe('issue.opened');
    expect(delivery.payload.data['number'])
      .toBe(42);
  });

  it('getSubscribers filters by event', () => {
    service.subscribe({
      url: 'https://example.com/hook',
      secret: 'sub-secret',
      events: ['repository.created'],
    });
    const subs = service.getSubscribers(
      'repository.created',
    );
    expect(subs).toHaveLength(1);

    const noSubs = service.getSubscribers(
      'issue.opened',
    );
    expect(noSubs).toHaveLength(0);
  });
});
