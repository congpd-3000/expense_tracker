import {
  IsNotEmpty,
  IsString,
  IsEnum,
  IsDateString,
  IsUUID,
  Matches,
} from 'class-validator';
import { TransactionType } from '../entities/transaction.entity';

export class CreateTransactionDto {
  @IsNotEmpty()
  @IsString()
  @Matches(/^\d+(\.\d{1,2})?$/, {
    message: 'Amount must be a positive number with up to 2 decimal places',
  })
  amount: string;

  @IsNotEmpty()
  @IsString()
  description: string;

  @IsNotEmpty()
  @IsDateString()
  date: string; // ISO date string (YYYY-MM-DD)

  @IsNotEmpty()
  @IsEnum(TransactionType)
  type: TransactionType;

  @IsNotEmpty()
  @IsUUID()
  categoryId: string;
}
