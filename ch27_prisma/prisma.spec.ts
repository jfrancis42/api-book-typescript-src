import 'reflect-metadata';
import { Test, TestingModule } from
  '@nestjs/testing';
import { PrismaService } from
  './src/prisma.service';
import { AppModule } from './src/app.module';

describe('PrismaService', () => {
  let prisma: PrismaService;
  let moduleRef: TestingModule;

  beforeAll(async () => {
    process.env['DATABASE_URL'] =
      'file:./test-prisma.db';

    moduleRef = await Test
      .createTestingModule({
        imports: [AppModule],
      })
      .compile();

    prisma = moduleRef.get<PrismaService>(
      PrismaService,
    );
    await prisma.$connect();

    // Create tables
    await prisma.$executeRawUnsafe(
      `CREATE TABLE IF NOT EXISTS User (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        login TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        name TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
    );
    await prisma.$executeRawUnsafe(
      `CREATE TABLE IF NOT EXISTS Repository (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        isPrivate INTEGER NOT NULL DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        ownerId INTEGER NOT NULL,
        FOREIGN KEY (ownerId) REFERENCES User(id),
        UNIQUE(ownerId, name)
      )`,
    );
  });

  afterAll(async () => {
    await prisma.$executeRawUnsafe(
      'DROP TABLE IF EXISTS Repository',
    );
    await prisma.$executeRawUnsafe(
      'DROP TABLE IF EXISTS User',
    );
    await moduleRef.close();
  });

  it('PrismaService is defined', () => {
    expect(prisma).toBeDefined();
  });

  it('can connect to SQLite', async () => {
    const result = await prisma.$queryRawUnsafe<
      Record<string, unknown>[]
    >('SELECT 1 as val');
    // SQLite returns the value as a number or
    // bigint depending on Prisma version
    const val = result[0]?.['val'];
    expect(Number(val)).toBe(1);
  });
});
