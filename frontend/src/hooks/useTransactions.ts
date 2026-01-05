import { useState, useEffect, useCallback } from 'react';
import { Transaction } from '../types/Transaction';
import { transactionService, TransactionFilters } from '../services/transactionService';

export function useTransactions(initialFilters?: TransactionFilters) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<TransactionFilters>(initialFilters || {});

  const fetchTransactions = useCallback(async (currentFilters?: TransactionFilters) => {
    try {
      setLoading(true);
      setError(null);
      const filtersToUse = currentFilters !== undefined ? currentFilters : filters;
      const data = await transactionService.getTransactions(filtersToUse);
      setTransactions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const applyFilters = useCallback((newFilters: TransactionFilters) => {
    setFilters(newFilters);
    fetchTransactions(newFilters);
  }, [fetchTransactions]);

  useEffect(() => {
    fetchTransactions();
  }, []);

  return {
    transactions,
    loading,
    error,
    filters,
    applyFilters,
    refetch: () => fetchTransactions(),
  };
}
