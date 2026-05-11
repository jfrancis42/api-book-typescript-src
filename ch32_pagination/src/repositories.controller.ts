import {
  Controller,
  Get,
  Query,
} from '@nestjs/common';
import { paginate, PageResult } from
  './pagination';

interface Repository {
  id: number;
  name: string;
}

// Seed data
const ALL_REPOS: Repository[] = Array.from(
  { length: 25 },
  (_, i) => ({ id: i + 1, name: `repo-${i + 1}` }),
);

interface ListQuery {
  page?: string;
  limit?: string;
}

@Controller('repositories')
export class RepositoriesController {
  @Get()
  findAll(
    @Query() query: ListQuery,
  ): PageResult<Repository> {
    const page = Math.max(
      1,
      parseInt(query.page ?? '1', 10) || 1,
    );
    const limit = Math.min(
      100,
      Math.max(
        1,
        parseInt(query.limit ?? '10', 10) || 10,
      ),
    );
    return paginate(ALL_REPOS, page, limit);
  }
}
