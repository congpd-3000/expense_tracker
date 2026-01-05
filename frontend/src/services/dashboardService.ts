import api from './api';

export type DashboardPeriod = 'day' | 'week' | 'month';

export interface DashboardSummary {
  totalIncome: string;
  totalExpenses: string;
  netBalance: string;
  transactionCount: number;
  incomeCount: number;
  expenseCount: number;
  period: string;
  startDate: string;
  endDate: string;
}

export const dashboardService = {
  async getSummary(period: DashboardPeriod = 'month'): Promise<DashboardSummary> {
    const response = await api.get<DashboardSummary>(`/dashboard/summary?period=${period}`);
    return response.data;
  },
};

export default dashboardService;
