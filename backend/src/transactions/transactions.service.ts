import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Transaction } from './entities/transaction.entity';
import { Category } from '../categories/entities/category.entity';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionCategoryDto } from './dto/update-transaction-category.dto';
import { FilterTransactionDto, SortBy } from './dto/filter-transaction.dto';
import Decimal from 'decimal.js';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private transactionsRepository: Repository<Transaction>,
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
  ) {}

  async create(createTransactionDto: CreateTransactionDto): Promise<Transaction> {
    // Validate amount (positive, max 2 decimals)
    const amount = new Decimal(createTransactionDto.amount);
    if (amount.isNegative() || amount.isZero()) {
      throw new BadRequestException('Amount must be positive');
    }
    if (amount.decimalPlaces() > 2) {
      throw new BadRequestException('Amount can have at most 2 decimal places');
    }
    if (amount.greaterThan(new Decimal('9999999999.99'))) {
      throw new BadRequestException('Amount exceeds maximum value');
    }

    // Verify category exists
    const category = await this.categoriesRepository.findOne({
      where: { id: createTransactionDto.categoryId },
    });
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const transaction = this.transactionsRepository.create({
      amount: createTransactionDto.amount,
      description: createTransactionDto.description,
      date: new Date(createTransactionDto.date),
      type: createTransactionDto.type,
      category,
    });

    return this.transactionsRepository.save(transaction);
  }

  async findAll(filters?: FilterTransactionDto): Promise<Transaction[]> {
    const queryBuilder = this.transactionsRepository
      .createQueryBuilder('transaction')
      .leftJoinAndSelect('transaction.category', 'category');

    // T092: Category filter
    if (filters?.categoryId) {
      queryBuilder.andWhere('transaction.categoryId = :categoryId', {
        categoryId: filters.categoryId,
      });
    }

    // T093: Type filter (income/expense)
    if (filters?.type) {
      queryBuilder.andWhere('transaction.type = :type', {
        type: filters.type,
      });
    }

    // T094: Date range filter
    if (filters?.dateFrom) {
      queryBuilder.andWhere('transaction.date >= :dateFrom', {
        dateFrom: filters.dateFrom,
      });
    }
    if (filters?.dateTo) {
      queryBuilder.andWhere('transaction.date <= :dateTo', {
        dateTo: filters.dateTo,
      });
    }

    // T095: Description search (case-insensitive LIKE)
    if (filters?.description) {
      queryBuilder.andWhere('LOWER(transaction.description) LIKE LOWER(:description)', {
        description: `%${filters.description}%`,
      });
    }

    // T097: Sorting support
    const sortBy = filters?.sortBy || SortBy.DATE_DESC;
    switch (sortBy) {
      case SortBy.DATE_ASC:
        queryBuilder.orderBy('transaction.date', 'ASC');
        break;
      case SortBy.DATE_DESC:
        queryBuilder.orderBy('transaction.date', 'DESC');
        break;
      case SortBy.AMOUNT_ASC:
        queryBuilder.orderBy('transaction.amount', 'ASC');
        break;
      case SortBy.AMOUNT_DESC:
        queryBuilder.orderBy('transaction.amount', 'DESC');
        break;
    }
    queryBuilder.addOrderBy('transaction.createdAt', 'DESC');

    // T098: Pagination support
    if (filters?.limit) {
      queryBuilder.take(filters.limit);
    }
    if (filters?.offset) {
      queryBuilder.skip(filters.offset);
    }

    return queryBuilder.getMany();
  }

  async findOne(id: string): Promise<Transaction> {
    const transaction = await this.transactionsRepository.findOne({
      where: { id },
    });

    if (!transaction) {
      throw new NotFoundException(`Transaction with ID ${id} not found`);
    }

    return transaction;
  }

  // T057: Update transaction category
  async updateCategory(
    id: string,
    updateTransactionCategoryDto: UpdateTransactionCategoryDto,
  ): Promise<Transaction> {
    // Find the transaction
    const transaction = await this.transactionsRepository.findOne({
      where: { id },
      relations: ['category'],
    });

    if (!transaction) {
      throw new NotFoundException(`Transaction with ID ${id} not found`);
    }

    // Verify new category exists
    const category = await this.categoriesRepository.findOne({
      where: { id: updateTransactionCategoryDto.categoryId },
    });

    if (!category) {
      throw new NotFoundException(
        `Category with ID ${updateTransactionCategoryDto.categoryId} not found`,
      );
    }

    // Update only the category
    transaction.category = category;
    transaction.categoryId = category.id;

    return this.transactionsRepository.save(transaction);
  }

  // T115-T116: Export transactions to CSV with field escaping
  async exportToCsv(filters?: FilterTransactionDto): Promise<string> {
    // Get transactions based on filters (without pagination for export)
    const filtersWithoutPagination = filters ? { ...filters, limit: undefined, offset: undefined } : undefined;
    const transactions = await this.findAll(filtersWithoutPagination);

    // CSV Header
    const header = 'Date,Description,Type,Category,Amount\n';

    // CSV Rows with field escaping
    const rows = transactions.map((transaction) => {
      const date = transaction.date.toISOString().split('T')[0];
      const description = this.escapeCsvField(transaction.description);
      const type = transaction.type;
      const category = this.escapeCsvField(transaction.category.name);
      const amount = transaction.amount;

      return `${date},${description},${type},${category},${amount}`;
    }).join('\n');

    return header + rows;
  }

  // T116: Escape CSV field (quotes for commas, newlines)
  private escapeCsvField(field: string): string {
    // If field contains comma, newline, or quote, wrap in quotes and escape internal quotes
    if (field.includes(',') || field.includes('\n') || field.includes('"')) {
      return `"${field.replace(/"/g, '""')}"`;
    }
    return field;
  }
}
