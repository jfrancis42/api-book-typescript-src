import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  NotFoundException,
  UseGuards,
  Query,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// ---- Types ----

export interface Repository {
  id: number;
  name: string;
  description: string | null;
  isPrivate: boolean;
  ownerId: number;
}

export interface CreateRepositoryDto {
  name: string;
  description?: string;
  isPrivate?: boolean;
}

export interface UpdateRepositoryDto {
  name?: string;
  description?: string;
  isPrivate?: boolean;
}

interface PageResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}

// ---- In-memory store ----

const store = new Map<number, Repository>();
let nextId = 1;

function seedStore(): void {
  if (store.size === 0) {
    store.set(1, {
      id: 1,
      name: 'hello-world',
      description: 'The classic',
      isPrivate: false,
      ownerId: 1,
    });
    nextId = 2;
  }
}

// ---- Controller ----

@Controller('repositories')
export class AppController {
  constructor() {
    seedStore();
  }

  @Get()
  findAll(
    @Query('page') pageStr = '1',
    @Query('limit') limitStr = '10',
  ): PageResult<Repository> {
    const page = Math.max(1, parseInt(pageStr, 10));
    const limit = Math.max(
      1, Math.min(100, parseInt(limitStr, 10)),
    );
    const all = Array.from(store.values());
    const start = (page - 1) * limit;
    return {
      data: all.slice(start, start + limit),
      meta: { page, limit, total: all.length },
    };
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Repository {
    const repo = store.get(id);
    if (!repo) throw new NotFoundException();
    return repo;
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(AuthGuard('jwt'))
  create(
    @Body() dto: CreateRepositoryDto,
  ): Repository {
    const repo: Repository = {
      id: nextId++,
      name: dto.name,
      description: dto.description ?? null,
      isPrivate: dto.isPrivate ?? false,
      ownerId: 1,
    };
    store.set(repo.id, repo);
    return repo;
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'))
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRepositoryDto,
  ): Repository {
    const existing = store.get(id);
    if (!existing) throw new NotFoundException();
    const updated: Repository = {
      ...existing,
      ...(dto.name !== undefined
        ? { name: dto.name } : {}),
      ...(dto.description !== undefined
        ? { description: dto.description } : {}),
      ...(dto.isPrivate !== undefined
        ? { isPrivate: dto.isPrivate } : {}),
    };
    store.set(id, updated);
    return updated;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(AuthGuard('jwt'))
  remove(
    @Param('id', ParseIntPipe) id: number,
  ): void {
    if (!store.has(id)) {
      throw new NotFoundException();
    }
    store.delete(id);
  }
}
