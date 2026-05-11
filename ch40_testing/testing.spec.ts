import 'reflect-metadata';
import {
  RepositoriesService,
} from './src/repositories.service';

// Full Prisma mock for unit testing
const mockCreate = jest.fn();
const mockFindMany = jest.fn();
const mockFindUnique = jest.fn();
const mockUpdate = jest.fn();
const mockDelete = jest.fn();

const mockPrisma = {
  repository: {
    create: mockCreate,
    findMany: mockFindMany,
    findUnique: mockFindUnique,
    update: mockUpdate,
    delete: mockDelete,
  },
};

const makeRepo = (overrides = {}) => ({
  id: 1,
  name: 'test-repo',
  description: null,
  isPrivate: false,
  createdAt: new Date(),
  ...overrides,
});

describe('RepositoriesService unit tests', () => {
  let service: RepositoriesService;

  beforeEach(() => {
    service = new RepositoriesService(
      mockPrisma as never,
    );
    jest.clearAllMocks();
  });

  it('create() calls prisma.create', async () => {
    const expected = makeRepo();
    mockCreate.mockResolvedValue(expected);

    const result = await service.create({
      name: 'test-repo',
    });
    expect(mockCreate).toHaveBeenCalledWith({
      data: {
        name: 'test-repo',
        description: undefined,
        isPrivate: false,
      },
    });
    expect(result).toEqual(expected);
  });

  it('findAll() returns all repos', async () => {
    const repos = [makeRepo(), makeRepo({ id: 2 })];
    mockFindMany.mockResolvedValue(repos);

    const result = await service.findAll();
    expect(result).toHaveLength(2);
  });

  it('findOne() throws for missing repo', async () => {
    mockFindUnique.mockResolvedValue(null);
    await expect(service.findOne(999))
      .rejects.toThrow('not found');
  });

  it('update() updates existing repo', async () => {
    const existing = makeRepo();
    const updated = makeRepo({
      name: 'updated',
    });
    mockFindUnique.mockResolvedValue(existing);
    mockUpdate.mockResolvedValue(updated);

    const result = await service.update(1, {
      name: 'updated',
    });
    expect(result.name).toBe('updated');
  });

  it('remove() deletes repo', async () => {
    const existing = makeRepo();
    mockFindUnique.mockResolvedValue(existing);
    mockDelete.mockResolvedValue(existing);

    await service.remove(1);
    expect(mockDelete).toHaveBeenCalledWith({
      where: { id: 1 },
    });
  });
});
