import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
  NotFoundException,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  CreateRepositoryDto,
} from './create-repository.dto';
import {
  UpdateRepositoryDto,
} from './update-repository.dto';

interface Repository {
  id: number;
  name: string;
  description: string | null;
  isPrivate: boolean;
}

const store = new Map<number, Repository>();
let nextId = 1;

@Controller('repositories')
@UsePipes(new ValidationPipe({ whitelist: true }))
export class RepositoriesController {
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
  create(
    @Body() dto: CreateRepositoryDto,
  ): Repository {
    const repo: Repository = {
      id: nextId++,
      name: dto.name,
      description: dto.description ?? null,
      isPrivate: dto.isPrivate ?? false,
    };
    store.set(repo.id, repo);
    return repo;
  }

  @Put(':id')
  replace(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateRepositoryDto,
  ): Repository {
    if (!store.has(id)) {
      throw new NotFoundException();
    }
    const repo: Repository = {
      id,
      name: dto.name,
      description: dto.description ?? null,
      isPrivate: dto.isPrivate ?? false,
    };
    store.set(id, repo);
    return repo;
  }

  @Patch(':id')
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
  remove(
    @Param('id', ParseIntPipe) id: number,
  ): void {
    if (!store.has(id)) {
      throw new NotFoundException();
    }
    store.delete(id);
  }
}
