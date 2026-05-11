import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from './src/app.module';

describe('JWT Authentication', () => {
  let app: INestApplication;
  let accessToken: string;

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

  it('POST /auth/login with valid creds', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .post('/auth/login')
      .send({ login: 'octocat', password: 'secret' });
    expect(res.status).toBe(201);
    expect(typeof res.body.accessToken)
      .toBe('string');
    accessToken = res.body.accessToken as string;
  });

  it('POST /auth/login with bad creds', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .post('/auth/login')
      .send({ login: 'octocat', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('GET /auth/me without token returns 401', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/auth/me');
    expect(res.status).toBe(401);
  });

  it('GET /auth/me with valid token', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .get('/auth/me')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(res.status).toBe(200);
    expect(res.body.login).toBe('octocat');
  });
});
