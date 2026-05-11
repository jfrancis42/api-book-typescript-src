import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import {
  INestApplication,
} from '@nestjs/common';
import request = require('supertest');
import { AppModule } from './src/app.module';

describe('ClassSerializerInterceptor', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test
      .createTestingModule({
        imports: [AppModule],
      })
      .compile();
    app = moduleRef.createNestApplication();
    // Need to enable the class-transformer
    // reflectMetadataProvider
    app.useGlobalInterceptors();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /users excludes password', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/users');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    const user = res.body[0] as
      Record<string, unknown>;
    expect(user).not.toHaveProperty('password');
  });

  it('GET /users excludes internalToken', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/users');
    const user = res.body[0] as
      Record<string, unknown>;
    expect(user).not.toHaveProperty(
      'internalToken',
    );
  });

  it('GET /users exposes login and email', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/users');
    const user = res.body[0] as
      Record<string, unknown>;
    expect(user).toHaveProperty('login');
    expect(user).toHaveProperty('email');
    expect(user.login).toBe('octocat');
  });

  it('GET /users/:id excludes sensitive data', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/users/1');
    expect(res.status).toBe(200);
    expect(res.body).not.toHaveProperty('password');
    expect(res.body).not.toHaveProperty(
      'internalToken',
    );
  });
});
