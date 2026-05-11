import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  ParseIntPipe,
  NotFoundException,
  ForbiddenException,
  UseFilters,
} from '@nestjs/common';
import { ProblemFilter } from './problem.filter';

interface Repository {
  id: number;
  name: string;
  isPrivate: boolean;
}

const store = new Map<number, Repository>([
  [1, { id: 1, name: 'public-repo', isPrivate: false }],
  [2, { id: 2, name: 'private-repo', isPrivate: true }],
]);

@Controller('repositories')
@UseFilters(ProblemFilter)
export class RepositoriesController {
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Repository {
    const repo = store.get(id);
    if (!repo) {
      throw new NotFoundException(
        `Repository ${id} not found`,
      );
    }
    if (repo.isPrivate) {
      throw new ForbiddenException(
        'This repository is private',
      );
    }
    return repo;
  }

  @Post()
  create(
    @Body() body: Partial<Repository>,
  ): Repository {
    if (!body.name) {
      throw new NotFoundException(
        'name is required',
      );
    }
    const repo: Repository = {
      id: store.size + 1,
      name: body.name,
      isPrivate: body.isPrivate ?? false,
    };
    store.set(repo.id, repo);
    return repo;
  }
}
