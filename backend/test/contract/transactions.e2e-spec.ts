import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { DataSource } from 'typeorm';
import { Category } from '../../src/categories/entities/category.entity';
import { Transaction } from '../../src/transactions/entities/transaction.entity';
import { TransactionType } from '../../src/transactions/entities/transaction.entity';

describe('Transactions API (Contract Tests)', () => {
  let app: INestApplication;
  let dataSource: DataSource;
  let foodCategoryId: string;
  let salaryCategoryId: string;
  let testTransactionId: string;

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
    
    // Seed categories
    const categoryRepo = dataSource.getRepository(Category);
    const foodCategory = categoryRepo.create({
      name: 'Food',
      isPredefined: true,
    });
    const salaryCategory = categoryRepo.create({
      name: 'Salary',
      isPredefined: true,
    });
    
    await categoryRepo.save([foodCategory, salaryCategory]);
    foodCategoryId = foodCategory.id;
    salaryCategoryId = salaryCategory.id;
  });

  afterAll(async () => {
    // Cleanup
    await dataSource.query('DELETE FROM transactions');
    await dataSource.query('DELETE FROM categories');
    await app.close();
  });

  // T029: Contract test for POST /transactions endpoint
  describe('POST /transactions', () => {
    it('creates transaction with valid data', async () => {
      const dto = {
        amount: '100.50',
        description: 'Grocery shopping',
        date: '2026-01-03',
        type: 'expense',
        categoryId: foodCategoryId,
      };

      const response = await request(app.getHttpServer())
        .post('/transactions')
        .send(dto)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.amount).toBe('100.50');
      expect(response.body.description).toBe('Grocery shopping');
      expect(response.body.date).toBe('2026-01-03');
      expect(response.body.type).toBe('expense');
      expect(response.body.category).toBeDefined();
      expect(response.body.category.id).toBe(foodCategoryId);
      expect(response.body.category.name).toBe('Food');
      expect(response.body.createdAt).toBeDefined();
      expect(response.body.updatedAt).toBeDefined();
      
      testTransactionId = response.body.id;
    });

    it('creates income transaction with valid data', async () => {
      const dto = {
        amount: '5000000.00',
        description: 'Monthly salary',
        date: '2026-01-01',
        type: 'income',
        categoryId: salaryCategoryId,
      };

      const response = await request(app.getHttpServer())
        .post('/transactions')
        .send(dto)
        .expect(201);

      expect(response.body.type).toBe('income');
      expect(response.body.amount).toBe('5000000.00');
    });

    it('rejects negative amount', async () => {
      const dto = {
        amount: '-50.00',
        description: 'Invalid transaction',
        date: '2026-01-03',
        type: 'expense',
        categoryId: foodCategoryId,
      };

      const response = await request(app.getHttpServer())
        .post('/transactions')
        .send(dto)
        .expect(400);

      expect(response.body.message).toBeDefined();
    });

    it('rejects zero amount', async () => {
      const dto = {
        amount: '0.00',
        description: 'Zero transaction',
        date: '2026-01-03',
        type: 'expense',
        categoryId: foodCategoryId,
      };

      const response = await request(app.getHttpServer())
        .post('/transactions')
        .send(dto)
        .expect(400);

      expect(response.body.message).toBeDefined();
    });

    it('rejects amount with more than 2 decimal places', async () => {
      const dto = {
        amount: '100.999',
        description: 'Too many decimals',
        date: '2026-01-03',
        type: 'expense',
        categoryId: foodCategoryId,
      };

      const response = await request(app.getHttpServer())
        .post('/transactions')
        .send(dto)
        .expect(400);

      expect(response.body.message).toBeDefined();
    });

    it('rejects amount exceeding maximum', async () => {
      const dto = {
        amount: '10000000000.00', // Exceeds 9,999,999,999.99
        description: 'Too large amount',
        date: '2026-01-03',
        type: 'expense',
        categoryId: foodCategoryId,
      };

      const response = await request(app.getHttpServer())
        .post('/transactions')
        .send(dto)
        .expect(400);

      expect(response.body.message).toBeDefined();
    });

    it('rejects missing description', async () => {
      const dto = {
        amount: '100.00',
        date: '2026-01-03',
        type: 'expense',
        categoryId: foodCategoryId,
      };

      await request(app.getHttpServer())
        .post('/transactions')
        .send(dto)
        .expect(400);
    });

    it('rejects empty description', async () => {
      const dto = {
        amount: '100.00',
        description: '',
        date: '2026-01-03',
        type: 'expense',
        categoryId: foodCategoryId,
      };

      await request(app.getHttpServer())
        .post('/transactions')
        .send(dto)
        .expect(400);
    });

    it('rejects invalid date format', async () => {
      const dto = {
        amount: '100.00',
        description: 'Test transaction',
        date: '03-01-2026', // Wrong format
        type: 'expense',
        categoryId: foodCategoryId,
      };

      await request(app.getHttpServer())
        .post('/transactions')
        .send(dto)
        .expect(400);
    });

    it('rejects invalid transaction type', async () => {
      const dto = {
        amount: '100.00',
        description: 'Test transaction',
        date: '2026-01-03',
        type: 'invalid-type',
        categoryId: foodCategoryId,
      };

      await request(app.getHttpServer())
        .post('/transactions')
        .send(dto)
        .expect(400);
    });

    it('rejects invalid category UUID', async () => {
      const dto = {
        amount: '100.00',
        description: 'Test transaction',
        date: '2026-01-03',
        type: 'expense',
        categoryId: 'invalid-uuid',
      };

      await request(app.getHttpServer())
        .post('/transactions')
        .send(dto)
        .expect(400);
    });

    it('rejects nonexistent category ID', async () => {
      const dto = {
        amount: '100.00',
        description: 'Test transaction',
        date: '2026-01-03',
        type: 'expense',
        categoryId: '99999999-9999-9999-9999-999999999999',
      };

      const response = await request(app.getHttpServer())
        .post('/transactions')
        .send(dto)
        .expect(404);

      expect(response.body.message).toContain('Category');
    });
  });

  // T032: Contract test for GET /transactions endpoint
  describe('GET /transactions', () => {
    beforeEach(async () => {
      // Create test transactions
      const transactionRepo = dataSource.getRepository(Transaction);
      
      const transactions = [
        transactionRepo.create({
          amount: '50.00',
          description: 'Coffee shop',
          date: new Date('2026-01-03'),
          type: TransactionType.EXPENSE,
          categoryId: foodCategoryId,
        }),
        transactionRepo.create({
          amount: '5000000.00',
          description: 'Monthly salary',
          date: new Date('2026-01-01'),
          type: TransactionType.INCOME,
          categoryId: salaryCategoryId,
        }),
        transactionRepo.create({
          amount: '150.00',
          description: 'Lunch at restaurant',
          date: new Date('2026-01-02'),
          type: TransactionType.EXPENSE,
          categoryId: foodCategoryId,
        }),
      ];
      
      await transactionRepo.save(transactions);
      testTransactionId = transactions[0].id;
    });

    it('returns all transactions', async () => {
      const response = await request(app.getHttpServer())
        .get('/transactions')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBe(3);
      
      // Verify sorting (DESC by date, then createdAt)
      const dates = response.body.map((t: any) => t.date);
      expect(dates[0]).toBe('2026-01-03'); // Most recent first
      expect(dates[2]).toBe('2026-01-01'); // Oldest last
    });

    it('returns transactions with category information', async () => {
      const response = await request(app.getHttpServer())
        .get('/transactions')
        .expect(200);

      expect(response.body[0].category).toBeDefined();
      expect(response.body[0].category).toHaveProperty('id');
      expect(response.body[0].category).toHaveProperty('name');
      expect(response.body[0].category).toHaveProperty('isPredefined');
    });

    it('returns empty array when no transactions exist', async () => {
      // Clean all transactions
      await dataSource.query('DELETE FROM transactions');

      const response = await request(app.getHttpServer())
        .get('/transactions')
        .expect(200);

      expect(response.body).toEqual([]);
    });

    it('preserves decimal precision in amounts', async () => {
      const response = await request(app.getHttpServer())
        .get('/transactions')
        .expect(200);

      const coffeeTransaction = response.body.find((t: any) => t.description === 'Coffee shop');
      expect(coffeeTransaction.amount).toBe('50.00');
      
      const salaryTransaction = response.body.find((t: any) => t.description === 'Monthly salary');
      expect(salaryTransaction.amount).toBe('5000000.00');
    });
  });

  // T035: Contract test for GET /transactions/:id endpoint
  describe('GET /transactions/:id', () => {
    beforeEach(async () => {
      // Create a test transaction
      const transactionRepo = dataSource.getRepository(Transaction);
      const transaction = transactionRepo.create({
        amount: '75.50',
        description: 'Test transaction',
        date: new Date('2026-01-03'),
        type: TransactionType.EXPENSE,
        categoryId: foodCategoryId,
      });
      
      const saved = await transactionRepo.save(transaction);
      testTransactionId = saved.id;
    });

    it('returns transaction by ID', async () => {
      const response = await request(app.getHttpServer())
        .get(`/transactions/${testTransactionId}`)
        .expect(200);

      expect(response.body.id).toBe(testTransactionId);
      expect(response.body.amount).toBe('75.50');
      expect(response.body.description).toBe('Test transaction');
      expect(response.body.type).toBe('expense');
      expect(response.body.category).toBeDefined();
      expect(response.body.category.id).toBe(foodCategoryId);
    });

    it('returns 404 for nonexistent ID', async () => {
      const nonexistentId = '99999999-9999-9999-9999-999999999999';
      
      const response = await request(app.getHttpServer())
        .get(`/transactions/${nonexistentId}`)
        .expect(404);

      expect(response.body.message).toContain('Transaction');
    });

    it('returns 400 for invalid UUID format', async () => {
      await request(app.getHttpServer())
        .get('/transactions/invalid-uuid')
        .expect(400);
    });

    it('includes all transaction fields', async () => {
      const response = await request(app.getHttpServer())
        .get(`/transactions/${testTransactionId}`)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('amount');
      expect(response.body).toHaveProperty('description');
      expect(response.body).toHaveProperty('date');
      expect(response.body).toHaveProperty('type');
      expect(response.body).toHaveProperty('category');
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
    });
  });

  // T059: Contract test for PATCH /transactions/:id/category endpoint
  describe('PATCH /transactions/:id/category', () => {
    let transportCategoryId: string;

    beforeEach(async () => {
      // Create test transaction and additional category
      const categoryRepo = dataSource.getRepository(Category);
      const transportCategory = categoryRepo.create({
        name: 'Transport',
        isPredefined: true,
      });
      await categoryRepo.save(transportCategory);
      transportCategoryId = transportCategory.id;

      const transactionRepo = dataSource.getRepository(Transaction);
      const transaction = transactionRepo.create({
        amount: '50.00',
        description: 'Coffee shop',
        date: new Date('2026-01-03'),
        type: TransactionType.EXPENSE,
        categoryId: foodCategoryId,
      });
      
      const saved = await transactionRepo.save(transaction);
      testTransactionId = saved.id;
    });

    it('updates transaction category successfully', async () => {
      const dto = { categoryId: transportCategoryId };

      const response = await request(app.getHttpServer())
        .patch(`/transactions/${testTransactionId}/category`)
        .send(dto)
        .expect(200);

      expect(response.body.id).toBe(testTransactionId);
      expect(response.body.category.id).toBe(transportCategoryId);
      expect(response.body.category.name).toBe('Transport');
      
      // Updated timestamp should be after created timestamp
      const createdAt = new Date(response.body.createdAt);
      const updatedAt = new Date(response.body.updatedAt);
      expect(updatedAt >= createdAt).toBe(true);
    });

    it('preserves other transaction fields when updating category', async () => {
      const dto = { categoryId: transportCategoryId };

      const response = await request(app.getHttpServer())
        .patch(`/transactions/${testTransactionId}/category`)
        .send(dto)
        .expect(200);

      // Original fields should remain unchanged
      expect(response.body.amount).toBe('50.00');
      expect(response.body.description).toBe('Coffee shop');
      expect(response.body.date).toBe('2026-01-03');
      expect(response.body.type).toBe('expense');
    });

    it('returns 404 for nonexistent transaction ID', async () => {
      const dto = { categoryId: transportCategoryId };
      const nonexistentId = '99999999-9999-9999-9999-999999999999';

      const response = await request(app.getHttpServer())
        .patch(`/transactions/${nonexistentId}/category`)
        .send(dto)
        .expect(404);

      expect(response.body.message).toContain('Transaction');
    });

    it('returns 404 for nonexistent category ID', async () => {
      const dto = { categoryId: '99999999-9999-9999-9999-999999999999' };

      const response = await request(app.getHttpServer())
        .patch(`/transactions/${testTransactionId}/category`)
        .send(dto)
        .expect(404);

      expect(response.body.message).toContain('Category');
    });

    it('returns 400 for invalid category UUID format', async () => {
      const dto = { categoryId: 'invalid-uuid' };

      await request(app.getHttpServer())
        .patch(`/transactions/${testTransactionId}/category`)
        .send(dto)
        .expect(400);
    });

    it('returns 400 for missing category ID', async () => {
      const dto = {};

      await request(app.getHttpServer())
        .patch(`/transactions/${testTransactionId}/category`)
        .send(dto)
        .expect(400);
    });

    it('returns 400 for empty category ID', async () => {
      const dto = { categoryId: '' };

      await request(app.getHttpServer())
        .patch(`/transactions/${testTransactionId}/category`)
        .send(dto)
        .expect(400);
    });

    it('can update category multiple times', async () => {
      // First update
      await request(app.getHttpServer())
        .patch(`/transactions/${testTransactionId}/category`)
        .send({ categoryId: transportCategoryId })
        .expect(200);

      // Second update back to original
      const response = await request(app.getHttpServer())
        .patch(`/transactions/${testTransactionId}/category`)
        .send({ categoryId: foodCategoryId })
        .expect(200);

      expect(response.body.category.id).toBe(foodCategoryId);
      expect(response.body.category.name).toBe('Food');
    });
  });
});
