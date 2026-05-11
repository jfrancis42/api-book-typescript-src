import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from './src/app.module';

describe('RepositoriesController', () => {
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

  it('GET /repositories returns array', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/repositories');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('POST /repositories creates a repo', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .post('/repositories')
      .send({ name: 'new-repo' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('new-repo');
    expect(typeof res.body.id).toBe('number');
  });

  it('GET /repositories/:id returns repo', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/repositories/1');
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('hello-world');
  });

  it(
    'GET /repositories/:id with invalid returns error',
    async () => {
      const res = await request(
        app.getHttpServer(),
      ).get('/repositories/9999');
      expect(res.status).toBe(200);
      expect(res.body.error).toBe('Not found');
    },
  );
});
