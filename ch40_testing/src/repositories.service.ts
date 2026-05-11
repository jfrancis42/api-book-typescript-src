import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

type Repo = {
  id: number;
  name: string;
  description: string | null;
  isPrivate: boolean;
  createdAt: Date;
};

@Injectable()
export class RepositoriesService {
  constructor(
    private readonly prisma: PrismaClient,
  ) {}

  create(data: {
    name: string;
    description?: string;
    isPrivate?: boolean;
  }): Promise<Repo> {
    return this.prisma.repository.create({
      data: {
        name: data.name,
        description: data.description,
        isPrivate: data.isPrivate ?? false,
      },
    });
  }

  findAll(): Promise<Repo[]> {
    return this.prisma.repository.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: number): Promise<Repo> {
    const repo = await
      this.prisma.repository.findUnique({
        where: { id },
      });
    if (!repo) {
      throw new NotFoundException(
        `Repository ${id} not found`,
      );
    }
    return repo;
  }

  async update(
    id: number,
    data: Partial<{
      name: string;
      description: string;
      isPrivate: boolean;
    }>,
  ): Promise<Repo> {
    await this.findOne(id); // throws if not found
    return this.prisma.repository.update({
      where: { id },
      data,
    });
  }

  async remove(id: number): Promise<void> {
    await this.findOne(id); // throws if not found
    await this.prisma.repository.delete({
      where: { id },
    });
  }
}
