import { Injectable } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

export interface ListOptions {
  search?: string;
  isPrivate?: boolean;
  orderBy?: 'name' | 'stars' | 'createdAt';
  page?: number;
  limit?: number;
}

@Injectable()
export class RepositoriesService {
  readonly #prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.#prisma = prisma;
  }

  async findMany(opts: ListOptions = {}) {
    const {
      search,
      isPrivate,
      orderBy = 'createdAt',
      page = 1,
      limit = 10,
    } = opts;

    const where: Record<string, unknown> = {};
    if (search !== undefined) {
      where['name'] = {
        contains: search,
      };
    }
    if (isPrivate !== undefined) {
      where['isPrivate'] = isPrivate;
    }

    return this.#prisma.repository.findMany({
      where,
      orderBy: { [orderBy]: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    });
  }
}
