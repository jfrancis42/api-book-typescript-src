import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from './src/app.module';

describe('POST /repositories (201 + Location)', () => {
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

  it('returns 201 status', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .post('/repositories')
      .send({ name: 'my-repo' });
    expect(res.status).toBe(201);
  });

  it('returns Location header', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .post('/repositories')
      .send({ name: 'another-repo' });
    expect(res.status).toBe(201);
    const location = res.headers['location'] as
      string | undefined;
    expect(location).toMatch(
      /^\/repositories\/\d+$/,
    );
  });

  it('returns created resource in body', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .post('/repositories')
      .send({
        name: 'typed-repo',
        description: 'A typed repository',
      });
    expect(res.body.name).toBe('typed-repo');
    expect(res.body.description)
      .toBe('A typed repository');
    expect(typeof res.body.id).toBe('number');
  });
});
