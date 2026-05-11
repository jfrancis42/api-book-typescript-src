import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from './src/app.module';

describe('PUT / PATCH / DELETE', () => {
  let app: INestApplication;
  let repoId: number;

  beforeAll(async () => {
    const moduleRef = await Test
      .createTestingModule({
        imports: [AppModule],
      })
      .compile();
    app = moduleRef.createNestApplication();
    await app.init();

    // Create a repo to work with
    const res = await request(app.getHttpServer())
      .post('/repositories')
      .send({ name: 'original' });
    repoId = res.body.id as number;
  });

  afterAll(async () => {
    await app.close();
  });

  it('PUT replaces the resource', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .put(`/repositories/${repoId}`)
      .send({
        name: 'replaced',
        isPrivate: true,
      });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('replaced');
    expect(res.body.isPrivate).toBe(true);
  });

  it('PATCH partially updates', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .patch(`/repositories/${repoId}`)
      .send({ description: 'patched desc' });
    expect(res.status).toBe(200);
    expect(res.body.description)
      .toBe('patched desc');
    // name unchanged
    expect(res.body.name).toBe('replaced');
  });

  it('DELETE returns 204', async () => {
    const res = await request(
      app.getHttpServer(),
    ).delete(`/repositories/${repoId}`);
    expect(res.status).toBe(204);
  });

  it('DELETE 404 for already deleted', async () => {
    const res = await request(
      app.getHttpServer(),
    ).delete(`/repositories/${repoId}`);
    expect(res.status).toBe(404);
  });
});
