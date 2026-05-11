import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import {
  INestApplication,
  VersioningType,
} from '@nestjs/common';
import request = require('supertest');
import { AppModule } from './src/app.module';

describe('API Versioning', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test
      .createTestingModule({
        imports: [AppModule],
      })
      .compile();
    app = moduleRef.createNestApplication();
    app.enableVersioning({
      type: VersioningType.URI,
    });
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /v1/repositories returns v1 shape', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/v1/repositories');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    // v1 only has id and name
    expect(res.body[0]).toHaveProperty('id');
    expect(res.body[0]).toHaveProperty('name');
    expect(res.body[0]).not.toHaveProperty(
      'description',
    );
  });

  it('GET /v2/repositories has full shape', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/v2/repositories');
    expect(res.status).toBe(200);
    expect(res.body[0]).toHaveProperty(
      'description',
    );
    expect(res.body[0]).toHaveProperty(
      'isPrivate',
    );
  });

  it('GET /v1/repositories/:id', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/v1/repositories/1');
    expect(res.status).toBe(200);
    expect(res.body.name)
      .toBe('hello-world');
    expect(res.body).not.toHaveProperty(
      'isPrivate',
    );
  });
});
