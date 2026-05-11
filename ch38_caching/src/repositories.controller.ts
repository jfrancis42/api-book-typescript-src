import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Header,
  Res,
  Req,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { createHash } from 'node:crypto';

interface Repository {
  id: number;
  name: string;
  updatedAt: string;
}

const REPOS: Repository[] = [
  {
    id: 1,
    name: 'hello-world',
    updatedAt: '2024-01-01T00:00:00Z',
  },
];

function computeETag(data: unknown): string {
  const hash = createHash('sha256')
    .update(JSON.stringify(data))
    .digest('hex');
  return `"${hash.slice(0, 16)}"`;
}

@Controller('repositories')
export class RepositoriesController {
  @Get()
  @Header(
    'Cache-Control',
    'public, max-age=60',
  )
  findAll(
    @Req() req: Request,
    @Res() res: Response,
  ): void {
    const etag = computeETag(REPOS);
    const ifNoneMatch =
      req.headers['if-none-match'];

    if (ifNoneMatch === etag) {
      res.status(HttpStatus.NOT_MODIFIED).end();
      return;
    }

    res
      .status(200)
      .setHeader('ETag', etag)
      .setHeader('Cache-Control', 'public, max-age=60')
      .json(REPOS);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: Request,
    @Res() res: Response,
  ): void {
    const repo = REPOS.find(r => r.id === id);
    if (!repo) {
      res.status(404).json({ error: 'Not found' });
      return;
    }

    const etag = computeETag(repo);
    const ifNoneMatch =
      req.headers['if-none-match'];

    if (ifNoneMatch === etag) {
      res.status(HttpStatus.NOT_MODIFIED).end();
      return;
    }

    res
      .status(200)
      .setHeader('ETag', etag)
      .setHeader(
        'Cache-Control',
        'private, max-age=300',
      )
      .json(repo);
  }
}
