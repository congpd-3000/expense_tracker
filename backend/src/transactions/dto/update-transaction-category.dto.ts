import { IsUUID, IsNotEmpty } from 'class-validator';

export class UpdateTransactionCategoryDto {
  @IsNotEmpty({ message: 'Category ID should not be empty' })
  @IsUUID('4', { message: 'Category ID must be a valid UUID' })
  categoryId: string;
}
