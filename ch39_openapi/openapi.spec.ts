import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import {
  INestApplication,
} from '@nestjs/common';
import {
  SwaggerModule,
  DocumentBuilder,
} from '@nestjs/swagger';
import request = require('supertest');
import { AppModule } from './src/app.module';

describe('OpenAPI / Swagger', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test
      .createTestingModule({
        imports: [AppModule],
      })
      .compile();
    app = moduleRef.createNestApplication();

    const config = new DocumentBuilder()
      .setTitle('Typed by Design API')
      .setVersion('1.0')
      .build();
    const document = SwaggerModule.createDocument(
      app, config,
    );
    SwaggerModule.setup('api', app, document);

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api-json returns OpenAPI spec', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/api-json');
    expect(res.status).toBe(200);
    expect(res.body.openapi).toMatch(/^3\./);
    expect(res.body.info.title)
      .toBe('Typed by Design API');
  });

  it('spec contains repositories path', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/api-json');
    expect(res.body.paths).toHaveProperty(
      '/repositories',
    );
  });

  it(
    'POST /repositories still works',
    async () => {
      const res = await request(
        app.getHttpServer(),
      )
        .post('/repositories')
        .send({ name: 'swagger-test-repo' });
      expect(res.status).toBe(201);
      expect(res.body.name)
        .toBe('swagger-test-repo');
    },
  );
});
