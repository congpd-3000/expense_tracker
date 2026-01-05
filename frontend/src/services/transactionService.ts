import api from './api';
import { Transaction, CreateTransactionDto, UpdateTransactionCategoryDto } from '../types/Transaction';

export interface TransactionFilters {
  categoryId?: string;
  type?: string;
  dateFrom?: string;
  dateTo?: string;
  description?: string;
  sortBy?: string;
  limit?: number;
  offset?: number;
}

export const transactionService = {
  async createTransaction(data: CreateTransactionDto): Promise<Transaction> {
    const response = await api.post<Transaction>('/transactions', data);
    return response.data;
  },

  async getTransactions(filters?: TransactionFilters): Promise<Transaction[]> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, value.toString());
        }
      });
    }
    const queryString = params.toString();
    const url = queryString ? `/transactions?${queryString}` : '/transactions';
    const response = await api.get<Transaction[]>(url);
    return response.data;
  },

  async getTransaction(id: string): Promise<Transaction> {
    const response = await api.get<Transaction>(`/transactions/${id}`);
    return response.data;
  },

  // T067: Update transaction category
  async updateCategory(id: string, data: UpdateTransactionCategoryDto): Promise<Transaction> {
    const response = await api.patch<Transaction>(`/transactions/${id}/category`, data);
    return response.data;
  },
};
