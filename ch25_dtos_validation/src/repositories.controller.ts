import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  CreateRepositoryDto,
} from './create-repository.dto';

export interface RepositoryDto {
  id: number;
  name: string;
  description: string | null;
  isPrivate: boolean;
}

let nextId = 1;

@Controller('repositories')
@UsePipes(
  new ValidationPipe({ whitelist: true }),
)
export class RepositoriesController {
  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() dto: CreateRepositoryDto,
  ): RepositoryDto {
    return {
      id: nextId++,
      name: dto.name,
      description: dto.description ?? null,
      isPrivate: dto.isPrivate ?? false,
    };
  }
}
