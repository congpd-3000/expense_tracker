import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  Res,
  Header,
} from '@nestjs/common';
import type { Response } from 'express';
import { TransactionsService } from './transactions.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionCategoryDto } from './dto/update-transaction-category.dto';
import { FilterTransactionDto } from './dto/filter-transaction.dto';
import { Transaction } from './entities/transaction.entity';

@Controller('transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Post()
  create(@Body() createTransactionDto: CreateTransactionDto): Promise<Transaction> {
    return this.transactionsService.create(createTransactionDto);
  }

  @Get()
  findAll(@Query() filters: FilterTransactionDto): Promise<Transaction[]> {
    return this.transactionsService.findAll(filters);
  }

  // T117-T119: GET /transactions/export - Export transactions to CSV
  // MUST be before @Get(':id') to avoid route conflict
  @Get('export')
  @Header('Content-Type', 'text/csv')
  async exportToCsv(
    @Query() filters: FilterTransactionDto,
    @Res() res: Response,
  ): Promise<void> {
    const csv = await this.transactionsService.exportToCsv(filters);
    
    // Generate timestamped filename
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `transactions-${timestamp}.csv`;
    
    // Set Content-Disposition header for download
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Transaction> {
    return this.transactionsService.findOne(id);
  }

  // T058: PATCH /transactions/:id/category - Update transaction category
  @Patch(':id/category')
  updateCategory(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTransactionCategoryDto: UpdateTransactionCategoryDto,
  ): Promise<Transaction> {
    return this.transactionsService.updateCategory(id, updateTransactionCategoryDto);
  }
}
