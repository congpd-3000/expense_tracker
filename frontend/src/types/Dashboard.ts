export type DashboardPeriod = 'day' | 'week' | 'month';

export interface DashboardSummary {
  totalIncome: string; // String to preserve decimal precision
  totalExpenses: string;
  netBalance: string;
  transactionCount: number;
  incomeCount: number;
  expenseCount: number;
  period: DashboardPeriod;
  startDate: string; // ISO date string
  endDate: string; // ISO date string
}
