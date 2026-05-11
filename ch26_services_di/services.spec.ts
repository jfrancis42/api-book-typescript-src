import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from './src/app.module';

describe('RepositoriesService (via HTTP)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleRef = await Test
      .createTestingModule({
        imports: [AppModule],
      })
      .compile();
    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('creates and lists repositories', async () => {
    await request(app.getHttpServer())
      .post('/repositories')
      .send({ name: 'alpha' })
      .expect(201);

    await request(app.getHttpServer())
      .post('/repositories')
      .send({ name: 'beta' })
      .expect(201);

    const res = await request(
      app.getHttpServer(),
    ).get('/repositories');
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it('GET :id returns single repo', async () => {
    const created = await request(
      app.getHttpServer(),
    )
      .post('/repositories')
      .send({ name: 'single' });
    const id: number = created.body.id as number;

    const res = await request(
      app.getHttpServer(),
    ).get(`/repositories/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('single');
  });

  it('GET :id 404 for missing repo', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/repositories/99999');
    expect(res.status).toBe(404);
  });

  it('DELETE removes repo', async () => {
    const created = await request(
      app.getHttpServer(),
    )
      .post('/repositories')
      .send({ name: 'to-delete' });
    const id: number = created.body.id as number;

    await request(app.getHttpServer())
      .delete(`/repositories/${id}`)
      .expect(204);

    await request(app.getHttpServer())
      .get(`/repositories/${id}`)
      .expect(404);
  });
});
