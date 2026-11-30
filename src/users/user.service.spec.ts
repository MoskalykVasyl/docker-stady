import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  // «Фальшивий» репозиторій: замість справжньої БД
  const repo = {
    find: jest.fn(),
    findOneBy: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    const moduleRef = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: repo },
      ],
    }).compile();

    service = moduleRef.get(UsersService);
  });

  it('findOne() повертає користувача, якщо він існує', async () => {
    const user = { id: 1, name: 'Vasyl', email: 'vasyl@example.com' };
    repo.findOneBy.mockResolvedValue(user);

    await expect(service.findOne(1)).resolves.toEqual(user);
    expect(repo.findOneBy).toHaveBeenCalledWith({ id: 1 });
  });

  it('findOne() кидає 404, якщо користувача немає', async () => {
    repo.findOneBy.mockResolvedValue(null);

    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('create() створює і зберігає користувача', async () => {
    const input = { name: 'Olena', email: 'olena@example.com' };
    repo.create.mockReturnValue(input);
    repo.save.mockResolvedValue({ id: 2, ...input });

    await expect(service.create(input)).resolves.toEqual({ id: 2, ...input });
    expect(repo.save).toHaveBeenCalledWith(input);
  });
});