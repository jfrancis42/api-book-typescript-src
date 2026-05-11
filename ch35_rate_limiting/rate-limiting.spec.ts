import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from './src/app.module';

describe('Rate Limiting', () => {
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

  it('GET /public returns 200', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/public');
    expect(res.status).toBe(200);
  });

  it(
    'GET /limited returns 200 on first call',
    async () => {
      const res = await request(
        app.getHttpServer(),
      ).get('/limited');
      expect(res.status).toBe(200);
    },
  );

  it(
    'GET /limited returns 429 after 3 requests',
    async () => {
      // Make 3 successful requests
      for (let i = 0; i < 3; i++) {
        await request(app.getHttpServer())
          .get('/limited');
      }
      // 4th should be throttled
      const res = await request(
        app.getHttpServer(),
      ).get('/limited');
      expect(res.status).toBe(429);
    },
  );
});
