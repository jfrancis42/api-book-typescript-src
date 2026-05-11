import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import { paginate } from './src/pagination';
import { AppModule } from './src/app.module';

describe('paginate()', () => {
  const items = Array.from(
    { length: 25 },
    (_, i) => i + 1,
  );

  it('first page has correct data', () => {
    const result = paginate(items, 1, 10);
    expect(result.data).toHaveLength(10);
    expect(result.data[0]).toBe(1);
    expect(result.data[9]).toBe(10);
  });

  it('last page has remaining items', () => {
    const result = paginate(items, 3, 10);
    expect(result.data).toHaveLength(5);
  });

  it('meta is correct', () => {
    const result = paginate(items, 2, 10);
    expect(result.meta.page).toBe(2);
    expect(result.meta.total).toBe(25);
    expect(result.meta.totalPages).toBe(3);
    expect(result.meta.hasNext).toBe(true);
    expect(result.meta.hasPrev).toBe(true);
  });

  it('first page has no prev', () => {
    const result = paginate(items, 1, 10);
    expect(result.meta.hasPrev).toBe(false);
    expect(result.meta.hasNext).toBe(true);
  });

  it('last page has no next', () => {
    const result = paginate(items, 3, 10);
    expect(result.meta.hasNext).toBe(false);
  });
});

describe('GET /repositories pagination', () => {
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

  it('returns paginated result', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/repositories?page=1&limit=10');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(10);
    expect(res.body.meta.total).toBe(25);
    expect(res.body.meta.totalPages).toBe(3);
  });

  it('page 2 has correct data', async () => {
    const res = await request(
      app.getHttpServer(),
    ).get('/repositories?page=2&limit=10');
    expect(res.body.data[0]?.id).toBe(11);
    expect(res.body.meta.hasPrev).toBe(true);
  });
});
