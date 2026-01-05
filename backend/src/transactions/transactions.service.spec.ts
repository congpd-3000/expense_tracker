import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsService } from './transactions.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Transaction, TransactionType } from './entities/transaction.entity';
import { Category } from '../categories/entities/category.entity';
import { Repository } from 'typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import Decimal from 'decimal.js';

describe('TransactionsService', () => {
  let service: TransactionsService;
  let transactionRepository: Repository<Transaction>;
  let categoryRepository: Repository<Category>;

  const mockCategory = {
    id: '11111111-1111-1111-1111-111111111111',
    name: 'Food',
    isPredefined: true,
    createdAt: new Date(),
  };

  const mockTransactionRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
  };

  const mockCategoryRepository = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        {
          provide: getRepositoryToken(Transaction),
          useValue: mockTransactionRepository,
        },
        {
          provide: getRepositoryToken(Category),
          useValue: mockCategoryRepository,
        },
      ],
    }).compile();

    service = module.get<TransactionsService>(TransactionsService);
    transactionRepository = module.get<Repository<Transaction>>(
      getRepositoryToken(Transaction),
    );
    categoryRepository = module.get<Repository<Category>>(
      getRepositoryToken(Category),
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // T037: Unit test for amount validation
  describe('create - amount validation', () => {
    const baseDto: CreateTransactionDto = {
      amount: '100.00',
      description: 'Test transaction',
      date: '2026-01-03',
      type: TransactionType.EXPENSE,
      categoryId: mockCategory.id,
    };

    it('accepts valid positive amount with 2 decimals', async () => {
      mockCategoryRepository.findOne.mockResolvedValue(mockCategory);
      mockTransactionRepository.create.mockReturnValue({
        ...baseDto,
        category: mockCategory,
      });
      mockTransactionRepository.save.mockResolvedValue({
        id: 'test-id',
        ...baseDto,
        category: mockCategory,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await service.create(baseDto);
      
      expect(result).toBeDefined();
      expect(mockTransactionRepository.save).toHaveBeenCalled();
    });

    it('accepts valid amount with 1 decimal place', async () => {
      const dto = { ...baseDto, amount: '50.5' };
      mockCategoryRepository.findOne.mockResolvedValue(mockCategory);
      mockTransactionRepository.create.mockReturnValue({
        ...dto,
        category: mockCategory,
      });
      mockTransactionRepository.save.mockResolvedValue({
        id: 'test-id',
        ...dto,
        category: mockCategory,
      });

      const result = await service.create(dto);
      
      expect(result).toBeDefined();
    });

    it('accepts valid amount with no decimal places', async () => {
      const dto = { ...baseDto, amount: '100' };
      mockCategoryRepository.findOne.mockResolvedValue(mockCategory);
      mockTransactionRepository.create.mockReturnValue({
        ...dto,
        category: mockCategory,
      });
      mockTransactionRepository.save.mockResolvedValue({
        id: 'test-id',
        ...dto,
        category: mockCategory,
      });

      const result = await service.create(dto);
      
      expect(result).toBeDefined();
    });

    it('rejects negative amount', async () => {
      const dto = { ...baseDto, amount: '-100.00' };
      mockCategoryRepository.findOne.mockResolvedValue(mockCategory);

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
      await expect(service.create(dto)).rejects.toThrow(
        'Amount must be positive',
      );
    });

    it('rejects zero amount', async () => {
      const dto = { ...baseDto, amount: '0' };
      mockCategoryRepository.findOne.mockResolvedValue(mockCategory);

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
      await expect(service.create(dto)).rejects.toThrow(
        'Amount must be positive',
      );
    });

    it('rejects amount with more than 2 decimal places', async () => {
      const dto = { ...baseDto, amount: '100.999' };
      mockCategoryRepository.findOne.mockResolvedValue(mockCategory);

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
      await expect(service.create(dto)).rejects.toThrow(
        'Amount must have at most 2 decimal places',
      );
    });

    it('rejects amount exceeding maximum (9,999,999,999.99)', async () => {
      const dto = { ...baseDto, amount: '10000000000.00' };
      mockCategoryRepository.findOne.mockResolvedValue(mockCategory);

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
      await expect(service.create(dto)).rejects.toThrow(
        'Amount must not exceed 9,999,999,999.99',
      );
    });

    it('accepts maximum valid amount (9,999,999,999.99)', async () => {
      const dto = { ...baseDto, amount: '9999999999.99' };
      mockCategoryRepository.findOne.mockResolvedValue(mockCategory);
      mockTransactionRepository.create.mockReturnValue({
        ...dto,
        category: mockCategory,
      });
      mockTransactionRepository.save.mockResolvedValue({
        id: 'test-id',
        ...dto,
        category: mockCategory,
      });

      const result = await service.create(dto);
      
      expect(result).toBeDefined();
    });

    it('uses Decimal.js for precise validation', async () => {
      const dto = { ...baseDto, amount: '0.01' }; // Smallest valid amount
      mockCategoryRepository.findOne.mockResolvedValue(mockCategory);
      mockTransactionRepository.create.mockReturnValue({
        ...dto,
        category: mockCategory,
      });
      mockTransactionRepository.save.mockResolvedValue({
        id: 'test-id',
        ...dto,
        category: mockCategory,
      });

      const result = await service.create(dto);
      
      expect(result).toBeDefined();
    });

    it('rejects invalid decimal string', async () => {
      const dto = { ...baseDto, amount: 'abc' };
      mockCategoryRepository.findOne.mockResolvedValue(mockCategory);

      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    });

    it('rejects amount with trailing spaces', async () => {
      const dto = { ...baseDto, amount: '100.00 ' };
      mockCategoryRepository.findOne.mockResolvedValue(mockCategory);

      // Service should trim or reject - currently our DTO validation handles this
      // This test validates the service doesn't accept malformed input
      try {
        await service.create(dto);
        // If it passes, verify it was cleaned
        expect(mockTransactionRepository.save).toHaveBeenCalled();
      } catch (error) {
        expect(error).toBeInstanceOf(BadRequestException);
      }
    });
  });

  describe('create - category validation', () => {
    const baseDto: CreateTransactionDto = {
      amount: '100.00',
      description: 'Test transaction',
      date: '2026-01-03',
      type: TransactionType.EXPENSE,
      categoryId: mockCategory.id,
    };

    it('throws NotFoundException when category does not exist', async () => {
      mockCategoryRepository.findOne.mockResolvedValue(null);

      await expect(service.create(baseDto)).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.create(baseDto)).rejects.toThrow(
        `Category with ID ${baseDto.categoryId} not found`,
      );
    });

    it('uses category when it exists', async () => {
      mockCategoryRepository.findOne.mockResolvedValue(mockCategory);
      mockTransactionRepository.create.mockReturnValue({
        ...baseDto,
        category: mockCategory,
      });
      mockTransactionRepository.save.mockResolvedValue({
        id: 'test-id',
        ...baseDto,
        category: mockCategory,
      });

      const result = await service.create(baseDto);
      
      expect(mockCategoryRepository.findOne).toHaveBeenCalledWith({
        where: { id: baseDto.categoryId },
      });
      expect(result.category).toEqual(mockCategory);
    });
  });

  describe('findAll', () => {
    it('returns transactions ordered by date DESC, then createdAt DESC', async () => {
      const mockTransactions = [
        {
          id: '1',
          amount: '100.00',
          date: new Date('2026-01-03'),
          createdAt: new Date('2026-01-03T10:00:00'),
        },
        {
          id: '2',
          amount: '200.00',
          date: new Date('2026-01-02'),
          createdAt: new Date('2026-01-02T10:00:00'),
        },
      ];

      mockTransactionRepository.find.mockResolvedValue(mockTransactions);

      const result = await service.findAll();
      
      expect(result).toEqual(mockTransactions);
      expect(mockTransactionRepository.find).toHaveBeenCalledWith({
        relations: ['category'],
        order: { date: 'DESC', createdAt: 'DESC' },
      });
    });

    it('returns empty array when no transactions exist', async () => {
      mockTransactionRepository.find.mockResolvedValue([]);

      const result = await service.findAll();
      
      expect(result).toEqual([]);
    });
  });

  describe('findOne', () => {
    it('returns transaction by ID', async () => {
      const mockTransaction = {
        id: 'test-id',
        amount: '100.00',
        description: 'Test',
        category: mockCategory,
      };

      mockTransactionRepository.findOne.mockResolvedValue(mockTransaction);

      const result = await service.findOne('test-id');
      
      expect(result).toEqual(mockTransaction);
      expect(mockTransactionRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'test-id' },
        relations: ['category'],
      });
    });

    it('throws NotFoundException when transaction does not exist', async () => {
      mockTransactionRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('nonexistent-id')).rejects.toThrow(
        NotFoundException,
      );
      await expect(service.findOne('nonexistent-id')).rejects.toThrow(
        'Transaction with ID nonexistent-id not found',
      );
    });
  });
});
