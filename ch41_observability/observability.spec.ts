import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from './src/app.module';

describe('Observability', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test
      .createTestingModule({
        imports: [AppModule],
      })
      .compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health returns ok', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('health response has uptime', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/health');
    expect(typeof res.body.uptime).toBe('number');
    expect(res.body.uptime).toBeGreaterThan(0);
  });

  it('health response has timestamp', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/health');
    expect(typeof res.body.timestamp).toBe('string');
    const d = new Date(res.body.timestamp as string);
    expect(d.getTime()).not.toBeNaN();
  });

  it('response includes x-request-id header', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/health');
    expect(res.headers['x-request-id'])
      .toBeDefined();
  });

  it('echoes provided x-request-id', async () => {
    const myId = 'my-trace-id-123';
    const res = await request(
      app.getHttpServer(),
    )
      .get('/health')
      .set('x-request-id', myId);
    expect(res.headers['x-request-id'])
      .toBe(myId);
    expect(res.body.requestId).toBe(myId);
  });
});
