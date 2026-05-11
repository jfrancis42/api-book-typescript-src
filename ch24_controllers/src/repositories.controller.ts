import {
  Controller,
  Get,
  Post,
  Param,
  Query,
  Body,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
} from '@nestjs/common';

export interface CreateRepositoryDto {
  name: string;
  description?: string;
  isPrivate?: boolean;
}

export interface RepositoryDto {
  id: number;
  name: string;
  description: string | null;
  isPrivate: boolean;
  owner: string;
}

export interface ListQueryDto {
  page?: number;
  limit?: number;
}

// In-memory store for demonstration
const repos: RepositoryDto[] = [
  {
    id: 1,
    name: 'hello-world',
    description: 'My first repository',
    isPrivate: false,
    owner: 'octocat',
  },
];
let nextId = 2;

@Controller('repositories')
export class RepositoriesController {
  @Get()
  findAll(
    @Query() query: ListQueryDto,
  ): RepositoryDto[] {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const start = (page - 1) * limit;
    return repos.slice(start, start + limit);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ): RepositoryDto | { error: string } {
    const repo = repos.find(r => r.id === id);
    if (!repo) {
      return { error: 'Not found' };
    }
    return repo;
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() dto: CreateRepositoryDto,
  ): RepositoryDto {
    const repo: RepositoryDto = {
      id: nextId++,
      name: dto.name,
      description: dto.description ?? null,
      isPrivate: dto.isPrivate ?? false,
      owner: 'octocat',
    };
    repos.push(repo);
    return repo;
  }
}
