import {
  Controller,
  Get,
  Post,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import {
  CreateRepositoryDto,
} from './create-repository.dto';

interface RepositoryDto {
  id: number;
  name: string;
  description: string | null;
  isPrivate: boolean;
}

const store: RepositoryDto[] = [];
let nextId = 1;

@ApiTags('repositories')
@Controller('repositories')
export class RepositoriesController {
  @Get()
  @ApiOperation({ summary: 'List repositories' })
  @ApiResponse({
    status: 200,
    description: 'Array of repositories',
  })
  findAll(): RepositoryDto[] {
    return store;
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a repository' })
  @ApiResponse({
    status: 201,
    description: 'Repository created',
  })
  create(
    @Body() dto: CreateRepositoryDto,
  ): RepositoryDto {
    const repo: RepositoryDto = {
      id: nextId++,
      name: dto.name,
      description: dto.description ?? null,
      isPrivate: dto.isPrivate ?? false,
    };
    store.push(repo);
    return repo;
  }
}
