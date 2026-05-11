import {
  Controller,
  Post,
  Body,
  Res,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';

export interface CreateRepositoryDto {
  name: string;
  description?: string;
}

export interface RepositoryDto {
  id: number;
  name: string;
  description: string | null;
}

let nextId = 1;
const store: RepositoryDto[] = [];

@Controller('repositories')
export class RepositoriesController {
  @Post()
  create(
    @Body() dto: CreateRepositoryDto,
    @Res() res: Response,
  ): void {
    const repo: RepositoryDto = {
      id: nextId++,
      name: dto.name,
      description: dto.description ?? null,
    };
    store.push(repo);

    res
      .status(HttpStatus.CREATED)
      .setHeader(
        'Location',
        `/repositories/${repo.id}`,
      )
      .json(repo);
  }
}
