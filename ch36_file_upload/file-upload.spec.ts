import 'reflect-metadata';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from './src/app.module';

describe('File Upload', () => {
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

  it('uploads a PNG file', async () => {
    // Minimal 1x1 PNG
    const pngBuffer = Buffer.from(
      '89504e470d0a1a0a0000000d49484452' +
      '00000001000000010802000000907753de' +
      '0000000c4944415408d76360f8cfc000' +
      '00000200011e21bc330000000049454e44' +
      'ae426082',
      'hex',
    );

    const res = await request(
      app.getHttpServer(),
    )
      .post('/repositories/1/avatar')
      .attach('file', pngBuffer, {
        filename: 'avatar.png',
        contentType: 'image/png',
      });
    expect(res.status).toBe(201);
    expect(res.body.filename).toBe('avatar.png');
    expect(res.body.mimetype).toBe('image/png');
    expect(res.body.repoId).toBe(1);
  });

  it('rejects non-image file', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .post('/repositories/1/avatar')
      .attach('file', Buffer.from('hello'), {
        filename: 'data.txt',
        contentType: 'text/plain',
      });
    expect(res.status).toBe(400);
  });

  it('rejects missing file', async () => {
    const res = await request(
      app.getHttpServer(),
    )
      .post('/repositories/1/avatar');
    expect(res.status).toBe(400);
  });
});
