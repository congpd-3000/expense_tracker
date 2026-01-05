export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
}

export interface Transaction {
  id: string;
  amount: string; // String to preserve decimal precision
  description: string;
  date: string; // ISO date string (YYYY-MM-DD)
  type: TransactionType;
  category: {
    id: string;
    name: string;
    isPredefined: boolean;
  };
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface CreateTransactionDto {
  amount: string;
  description: string;
  date: string; // ISO date string (YYYY-MM-DD)
  type: TransactionType;
  categoryId: string;
}

export interface UpdateTransactionCategoryDto {
  categoryId: string;
}
