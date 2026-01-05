import api from './api';
import { Category, CreateCategoryDto } from '../types/Category';

// T061: Category service methods
export const getCategories = async (): Promise<Category[]> => {
  const response = await api.get<Category[]>('/categories');
  return response.data;
};

export const createCategory = async (data: CreateCategoryDto): Promise<Category> => {
  const response = await api.post<Category>('/categories', data);
  return response.data;
};

export const categoryService = {
  getCategories,
  createCategory,
};

export default categoryService;
