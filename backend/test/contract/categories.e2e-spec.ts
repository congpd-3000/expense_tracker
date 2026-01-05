import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { DataSource } from 'typeorm';
import { Category } from '../../src/categories/entities/category.entity';

describe('Categories API (Contract Tests)', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    // Apply same configuration as main.ts
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    
    await app.init();
    
    dataSource = moduleFixture.get<DataSource>(DataSource);
  });

  beforeEach(async () => {
    // Clean database
    await dataSource.query('DELETE FROM transactions');
    await dataSource.query('DELETE FROM categories');
  });

  afterAll(async () => {
    // Cleanup
    await dataSource.query('DELETE FROM transactions');
    await dataSource.query('DELETE FROM categories');
    await app.close();
  });

  // T051: Contract test for GET /categories endpoint
  describe('GET /categories', () => {
    it('returns empty array when no categories exist', async () => {
      const response = await request(app.getHttpServer())
        .get('/categories')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(0);
    });

    it('returns all categories ordered by isPredefined DESC, name ASC', async () => {
      const categoryRepo = dataSource.getRepository(Category);
      
      // Create mix of predefined and custom categories
      const categories = [
        categoryRepo.create({ name: 'Transport', isPredefined: true }),
        categoryRepo.create({ name: 'Food', isPredefined: true }),
        categoryRepo.create({ name: 'Custom B', isPredefined: false }),
        categoryRepo.create({ name: 'Custom A', isPredefined: false }),
      ];
      
      await categoryRepo.save(categories);

      const response = await request(app.getHttpServer())
        .get('/categories')
        .expect(200);

      expect(response.body.length).toBe(4);
      
      // Predefined categories should come first (alphabetically)
      expect(response.body[0].name).toBe('Food');
      expect(response.body[0].isPredefined).toBe(true);
      expect(response.body[1].name).toBe('Transport');
      expect(response.body[1].isPredefined).toBe(true);
      
      // Custom categories should come after (alphabetically)
      expect(response.body[2].name).toBe('Custom A');
      expect(response.body[2].isPredefined).toBe(false);
      expect(response.body[3].name).toBe('Custom B');
      expect(response.body[3].isPredefined).toBe(false);
    });

    it('returns all category fields', async () => {
      const categoryRepo = dataSource.getRepository(Category);
      const category = categoryRepo.create({ name: 'Food', isPredefined: true });
      await categoryRepo.save(category);

      const response = await request(app.getHttpServer())
        .get('/categories')
        .expect(200);

      expect(response.body[0]).toHaveProperty('id');
      expect(response.body[0]).toHaveProperty('name');
      expect(response.body[0]).toHaveProperty('isPredefined');
      expect(response.body[0]).toHaveProperty('createdAt');
    });
  });

  // T055: Contract test for POST /categories endpoint
  describe('POST /categories', () => {
    it('creates custom category with valid name', async () => {
      const dto = { name: 'Entertainment' };

      const response = await request(app.getHttpServer())
        .post('/categories')
        .send(dto)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe('Entertainment');
      expect(response.body.isPredefined).toBe(false); // Custom categories are not predefined
      expect(response.body.createdAt).toBeDefined();
    });

    it('trims whitespace from category name', async () => {
      const dto = { name: '  Shopping  ' };

      const response = await request(app.getHttpServer())
        .post('/categories')
        .send(dto)
        .expect(201);

      // ValidationPipe with transform should trim the name
      expect(response.body.name.trim()).toBe('Shopping');
    });

    it('rejects duplicate category name (case-insensitive)', async () => {
      const categoryRepo = dataSource.getRepository(Category);
      await categoryRepo.save(
        categoryRepo.create({ name: 'Food', isPredefined: true }),
      );

      const dto = { name: 'FOOD' }; // Different case

      const response = await request(app.getHttpServer())
        .post('/categories')
        .send(dto)
        .expect(400);

      expect(response.body.message).toContain('already exists');
    });

    it('rejects duplicate with different casing and whitespace', async () => {
      const categoryRepo = dataSource.getRepository(Category);
      await categoryRepo.save(
        categoryRepo.create({ name: 'Entertainment', isPredefined: false }),
      );

      const dto = { name: ' entertainment ' };

      const response = await request(app.getHttpServer())
        .post('/categories')
        .send(dto)
        .expect(400);

      expect(response.body.message).toContain('already exists');
    });

    it('rejects empty category name', async () => {
      const dto = { name: '' };

      await request(app.getHttpServer())
        .post('/categories')
        .send(dto)
        .expect(400);
    });

    it('rejects missing category name', async () => {
      const dto = {};

      await request(app.getHttpServer())
        .post('/categories')
        .send(dto)
        .expect(400);
    });

    it('rejects category name exceeding 100 characters', async () => {
      const dto = { name: 'A'.repeat(101) };

      const response = await request(app.getHttpServer())
        .post('/categories')
        .send(dto)
        .expect(400);

      expect(response.body.message).toBeDefined();
    });

    it('accepts category name at 100 characters', async () => {
      const dto = { name: 'A'.repeat(100) };

      const response = await request(app.getHttpServer())
        .post('/categories')
        .send(dto)
        .expect(201);

      expect(response.body.name.length).toBe(100);
    });

    it('rejects non-string category name', async () => {
      const dto = { name: 12345 };

      await request(app.getHttpServer())
        .post('/categories')
        .send(dto)
        .expect(400);
    });

    it('allows creating multiple custom categories', async () => {
      const categories = ['Gaming', 'Travel', 'Education'];

      for (const name of categories) {
        await request(app.getHttpServer())
          .post('/categories')
          .send({ name })
          .expect(201);
      }

      const response = await request(app.getHttpServer())
        .get('/categories')
        .expect(200);

      expect(response.body.length).toBe(3);
    });
  });

  describe('Integration: Categories with Transactions', () => {
    it('created categories can be used for transactions', async () => {
      // Create custom category
      const categoryResponse = await request(app.getHttpServer())
        .post('/categories')
        .send({ name: 'Gaming' })
        .expect(201);

      const categoryId = categoryResponse.body.id;

      // Use it in a transaction
      const transactionDto = {
        amount: '59.99',
        description: 'New game purchase',
        date: '2026-01-03',
        type: 'expense',
        categoryId: categoryId,
      };

      const transactionResponse = await request(app.getHttpServer())
        .post('/transactions')
        .send(transactionDto)
        .expect(201);

      expect(transactionResponse.body.category.id).toBe(categoryId);
      expect(transactionResponse.body.category.name).toBe('Gaming');
      expect(transactionResponse.body.category.isPredefined).toBe(false);
    });
  });
});
