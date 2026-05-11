import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from './src/app.module';

describe('AppController (e2e)', () => {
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

  it('GET / returns greeting', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/');
    expect(res.status).toBe(200);
    expect(res.text).toBe(
      'Hello from Typed by Design',
    );
  });

  it('GET /health returns ok', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});
