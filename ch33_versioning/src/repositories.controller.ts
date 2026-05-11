import {
  Controller,
  Get,
  Version,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

interface RepositoryV1 {
  id: number;
  name: string;
}

interface RepositoryV2 {
  id: number;
  name: string;
  description: string | null;
  isPrivate: boolean;
}

const store: RepositoryV2[] = [
  {
    id: 1,
    name: 'hello-world',
    description: 'A demo repository',
    isPrivate: false,
  },
];

@Controller('repositories')
export class RepositoriesController {
  @Get()
  @Version('1')
  findAllV1(): RepositoryV1[] {
    return store.map(r => ({
      id: r.id,
      name: r.name,
    }));
  }

  @Get()
  @Version('2')
  findAllV2(): RepositoryV2[] {
    return store;
  }

  @Get(':id')
  @Version('1')
  findOneV1(
    @Param('id', ParseIntPipe) id: number,
  ): RepositoryV1 | { error: string } {
    const repo = store.find(r => r.id === id);
    if (!repo) return { error: 'Not found' };
    return { id: repo.id, name: repo.name };
  }

  @Get(':id')
  @Version('2')
  findOneV2(
    @Param('id', ParseIntPipe) id: number,
  ): RepositoryV2 | { error: string } {
    const repo = store.find(r => r.id === id);
    if (!repo) return { error: 'Not found' };
    return repo;
  }
}
