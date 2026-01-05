export interface Category {
  id: string;
  name: string;
  isPredefined: boolean;
  createdAt: string; // ISO timestamp
}

export interface CreateCategoryDto {
  name: string;
}
