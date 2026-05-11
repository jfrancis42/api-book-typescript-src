import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from './src/app.module';

describe('HTTP Caching', () => {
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

  it('GET /repositories returns Cache-Control', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/repositories');
    expect(res.status).toBe(200);
    expect(res.headers['cache-control'])
      .toContain('max-age=60');
  });

  it('returns ETag header', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/repositories');
    expect(res.headers['etag']).toBeDefined();
    expect(res.headers['etag'])
      .toMatch(/^"[0-9a-f]+"$/);
  });

  it('returns 304 on matching ETag', async () => {
    const first = await request(
      app.getHttpServer(),
    ).get('/repositories');
    const etag = first.headers['etag'] as string;

    const second = await request(
      app.getHttpServer(),
    )
      .get('/repositories')
      .set('If-None-Match', etag);
    expect(second.status).toBe(304);
  });

  it('GET :id returns 200 with Cache-Control', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/repositories/1');
    expect(res.status).toBe(200);
    expect(res.headers['cache-control'])
      .toContain('max-age=300');
  });
});
