import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import request from 'supertest';
import { Repository } from 'typeorm';
import { AppModule } from '../src/app.module';
import { User } from '../src/users/user.entity';

describe('Users API (integration, real Postgres)', () => {
  let app: INestApplication;
  let repo: Repository<User>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule], // увесь застосунок, разом зі справжнім TypeORM
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
    repo = moduleRef.get(getRepositoryToken(User));
  });

  beforeEach(async () => {
    await repo.clear(); // кожен тест починає з порожньої таблиці
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /users створює користувача і зберігає його в БД', async () => {
    const res = await request(app.getHttpServer())
      .post('/users')
      .send({ name: 'Vasyl', email: 'vasyl@example.com' })
      .expect(201);

    expect(res.body).toMatchObject({ id: expect.any(Number), name: 'Vasyl' });

    const inDb = await repo.findOneBy({ email: 'vasyl@example.com' });
    expect(inDb?.name).toBe('Vasyl');
  });

  it('GET /users повертає всіх користувачів', async () => {
    await repo.save([
      { name: 'Vasyl', email: 'vasyl@example.com' },
      { name: 'Olena', email: 'olena@example.com' },
    ]);

    const res = await request(app.getHttpServer()).get('/users').expect(200);

    expect(res.body).toHaveLength(2);
  });

  it('GET /users/:id повертає 404 для неіснуючого користувача', () => {
    return request(app.getHttpServer()).get('/users/999999').expect(404);
  });

  it('DELETE /users/:id видаляє користувача з БД', async () => {
    const user = await repo.save({ name: 'Temp', email: 'temp@example.com' });

    // await request(app.getHttpServer()).delete(`/users/${user.id}`).expect(200);

    expect(await repo.findOneBy({ id: user.id })).toBeNull();
  });
});
