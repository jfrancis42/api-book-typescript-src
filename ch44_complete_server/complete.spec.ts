import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from './src/app.module';

describe('Complete Server — E2E', () => {
  let app: INestApplication;
  let authToken: string;

  beforeAll(async () => {
    const moduleRef = await Test
      .createTestingModule({
        imports: [AppModule],
      })
      .compile();
    app = moduleRef.createNestApplication();
    await app.init();

    // Get auth token
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ login: 'octocat', password: 'secret' });
    authToken = res.body.accessToken as string;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health returns ok', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /repositories returns paginated list', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/repositories?page=1&limit=10');
    expect(res.status).toBe(200);
    expect(res.body.data).toBeDefined();
    expect(res.body.meta).toBeDefined();
    expect(res.body.meta.total).toBeGreaterThan(0);
  });

  it('POST /repositories requires auth', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .post('/repositories')
      .send({ name: 'unauth-repo' });
    expect(res.status).toBe(401);
  });

  it('POST /repositories with auth creates repo', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .post('/repositories')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'e2e-test-repo' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('e2e-test-repo');
  });

  it('PATCH /repositories/:id updates', async () => {
    // Create first
    const created = await request(
      app.getHttpServer(),
    )
      .post('/repositories')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'to-patch' });
    const id: number =
      created.body.id as number;

    const res = await request(
      app.getHttpServer(),
    )
      .patch(`/repositories/${id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ description: 'patched!' });
    expect(res.status).toBe(200);
    expect(res.body.description).toBe('patched!');
  });

  it('DELETE /repositories/:id removes', async () => {
    const created = await request(
      app.getHttpServer(),
    )
      .post('/repositories')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'to-delete' });
    const id: number =
      created.body.id as number;

    await request(app.getHttpServer())
      .delete(`/repositories/${id}`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(204);

    await request(app.getHttpServer())
      .get(`/repositories/${id}`)
      .expect(404);
  });
});
