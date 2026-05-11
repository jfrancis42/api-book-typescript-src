import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from './src/app.module';

describe('Problem JSON error handling', () => {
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

  it('404 returns problem+json', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/repositories/9999');
    expect(res.status).toBe(404);
    expect(res.headers['content-type'])
      .toMatch(/problem\+json/);
    expect(res.body.type)
      .toContain('httpstatuses.io/404');
    expect(res.body.status).toBe(404);
  });

  it('403 returns problem+json', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/repositories/2');
    expect(res.status).toBe(403);
    expect(res.headers['content-type'])
      .toMatch(/problem\+json/);
    expect(res.body.status).toBe(403);
  });

  it('200 for public repo', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/repositories/1');
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('public-repo');
  });
});
