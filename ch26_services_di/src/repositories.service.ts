import { Injectable, NotFoundException } from
  '@nestjs/common';

export interface Repository {
  id: number;
  name: string;
  description: string | null;
  isPrivate: boolean;
}

export interface CreateRepositoryDto {
  name: string;
  description?: string;
  isPrivate?: boolean;
}

@Injectable()
export class RepositoriesService {
  readonly #store: Map<number, Repository> =
    new Map();
  #nextId = 1;

  create(dto: CreateRepositoryDto): Repository {
    const repo: Repository = {
      id: this.#nextId++,
      name: dto.name,
      description: dto.description ?? null,
      isPrivate: dto.isPrivate ?? false,
    };
    this.#store.set(repo.id, repo);
    return repo;
  }

  findAll(): Repository[] {
    return Array.from(this.#store.values());
  }

  findOne(id: number): Repository {
    const repo = this.#store.get(id);
    if (!repo) {
      throw new NotFoundException(
        `Repository ${id} not found`,
      );
    }
    return repo;
  }

  remove(id: number): void {
    if (!this.#store.has(id)) {
      throw new NotFoundException(
        `Repository ${id} not found`,
      );
    }
    this.#store.delete(id);
  }
}
