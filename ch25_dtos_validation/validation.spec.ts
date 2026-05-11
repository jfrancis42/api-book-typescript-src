import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from './src/app.module';

describe('DTO Validation', () => {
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

  it('accepts valid DTO', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .post('/repositories')
      .send({ name: 'my-repo' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('my-repo');
  });

  it('rejects missing name', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .post('/repositories')
      .send({ description: 'no name here' });
    expect(res.status).toBe(400);
  });

  it('rejects name too long', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .post('/repositories')
      .send({ name: 'x'.repeat(101) });
    expect(res.status).toBe(400);
  });

  it('rejects name with invalid chars', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .post('/repositories')
      .send({ name: 'has spaces!' });
    expect(res.status).toBe(400);
  });

  it('strips unknown fields (whitelist)', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .post('/repositories')
      .send({
        name: 'clean-repo',
        unknown: 'hacked',
      });
    expect(res.status).toBe(201);
    expect(res.body.unknown).toBeUndefined();
  });
});
