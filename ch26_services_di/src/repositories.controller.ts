import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  RepositoriesService,
  Repository,
  CreateRepositoryDto,
} from './repositories.service';

@Controller('repositories')
export class RepositoriesController {
  constructor(
    private readonly reposService:
      RepositoriesService,
  ) {}

  @Get()
  findAll(): Repository[] {
    return this.reposService.findAll();
  }

  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
  ): Repository {
    return this.reposService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() dto: CreateRepositoryDto,
  ): Repository {
    return this.reposService.create(dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('id', ParseIntPipe) id: number,
  ): void {
    this.reposService.remove(id);
  }
}
