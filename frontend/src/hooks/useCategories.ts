import { useState, useEffect } from 'react';
import { Category } from '../types/Category';
import categoryService from '../services/categoryService';

// T062: Custom hook for categories
export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await categoryService.getCategories();
      setCategories(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch categories');
      console.error('Error fetching categories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const refetch = () => {
    fetchCategories();
  };

  const addCategory = async (name: string): Promise<void> => {
    try {
      const newCategory = await categoryService.createCategory({ name });
      setCategories((prev) => [...prev, newCategory]);
    } catch (err) {
      throw err;
    }
  };

  return {
    categories,
    loading,
    error,
    refetch,
    addCategory,
  };
};

export default useCategories;
