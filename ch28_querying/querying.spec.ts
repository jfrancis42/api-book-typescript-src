import 'reflect-metadata';
import {
  RepositoriesService,
} from './src/repositories.service';

// Mock PrismaClient
const mockFindMany = jest.fn();
const mockPrisma = {
  repository: {
    findMany: mockFindMany,
  },
};

describe('RepositoriesService queries', () => {
  let service: RepositoriesService;

  beforeEach(() => {
    service = new RepositoriesService(
      mockPrisma as never,
    );
    mockFindMany.mockReset();
  });

  it('findMany with no options', async () => {
    mockFindMany.mockResolvedValue([]);
    await service.findMany();
    expect(mockFindMany).toHaveBeenCalledWith({
      where: {},
      orderBy: { createdAt: 'desc' },
      skip: 0,
      take: 10,
    });
  });

  it('findMany with search filter', async () => {
    mockFindMany.mockResolvedValue([]);
    await service.findMany({ search: 'nest' });
    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { name: { contains: 'nest' } },
      }),
    );
  });

  it('findMany with pagination', async () => {
    mockFindMany.mockResolvedValue([]);
    await service.findMany({
      page: 3,
      limit: 5,
    });
    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        skip: 10,
        take: 5,
      }),
    );
  });

  it('findMany with orderBy stars', async () => {
    mockFindMany.mockResolvedValue([]);
    await service.findMany({ orderBy: 'stars' });
    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        orderBy: { stars: 'desc' },
      }),
    );
  });

  it('filters by isPrivate', async () => {
    mockFindMany.mockResolvedValue([]);
    await service.findMany({ isPrivate: false });
    expect(mockFindMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { isPrivate: false },
      }),
    );
  });
});
