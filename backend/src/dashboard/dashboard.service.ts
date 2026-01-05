import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction, TransactionType } from '../transactions/entities/transaction.entity';
import { DashboardSummaryDto } from './dto/dashboard-summary.dto';
import Decimal from 'decimal.js';
import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  format,
} from 'date-fns';

export type DashboardPeriod = 'day' | 'week' | 'month';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
  ) {}

  // T071-T074: Get dashboard summary with date filtering and calculations
  async getSummary(period: DashboardPeriod = 'month'): Promise<DashboardSummaryDto> {
    const now = new Date();
    
    // T072: Calculate date range based on period
    let startDate: Date;
    let endDate: Date;

    switch (period) {
      case 'day':
        startDate = startOfDay(now);
        endDate = endOfDay(now);
        break;
      case 'week':
        // Week starts on Monday
        startDate = startOfWeek(now, { weekStartsOn: 1 });
        endDate = endOfWeek(now, { weekStartsOn: 1 });
        break;
      case 'month':
        startDate = startOfMonth(now);
        endDate = endOfMonth(now);
        break;
      default:
        startDate = startOfMonth(now);
        endDate = endOfMonth(now);
    }

    // T073: SQL aggregation query for income and expenses
    const transactions = await this.transactionRepository
      .createQueryBuilder('transaction')
      .where('transaction.date >= :startDate', { startDate: format(startDate, 'yyyy-MM-dd') })
      .andWhere('transaction.date <= :endDate', { endDate: format(endDate, 'yyyy-MM-dd') })
      .getMany();

    // Calculate totals using Decimal.js for precision
    let totalIncome = new Decimal(0);
    let totalExpenses = new Decimal(0);
    let incomeCount = 0;
    let expenseCount = 0;

    for (const transaction of transactions) {
      const amount = new Decimal(transaction.amount);
      if (transaction.type === TransactionType.INCOME) {
        totalIncome = totalIncome.plus(amount);
        incomeCount++;
      } else {
        totalExpenses = totalExpenses.plus(amount);
        expenseCount++;
      }
    }

    // T074: Calculate net balance
    const netBalance = totalIncome.minus(totalExpenses);

    return {
      totalIncome: totalIncome.toFixed(2),
      totalExpenses: totalExpenses.toFixed(2),
      netBalance: netBalance.toFixed(2),
      transactionCount: transactions.length,
      incomeCount,
      expenseCount,
      period,
      startDate: format(startDate, 'yyyy-MM-dd'),
      endDate: format(endDate, 'yyyy-MM-dd'),
    };
  }
}
