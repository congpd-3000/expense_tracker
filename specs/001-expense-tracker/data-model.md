# Data Model: Expense Tracker

**Purpose**: Define database schema, entities, relationships, and constraints  
**Status**: Complete  
**Date**: 2026-01-03

## Overview

The data model consists of two primary entities (**Transaction**, **Category**) with a many-to-one relationship. All design decisions align with Constitution Principle I (Data Integrity First) and enforce financial accuracy through database constraints.

---

## Entity Relationship Diagram

```
┌─────────────────────────┐
│      categories         │
├─────────────────────────┤
│ id (UUID, PK)           │◄──────┐
│ name (VARCHAR)          │       │
│ is_predefined (BOOLEAN) │       │
│ created_at (TIMESTAMP)  │       │
└─────────────────────────┘       │
                                  │ Many-to-One
                                  │
┌─────────────────────────┐       │
│     transactions        │       │
├─────────────────────────┤       │
│ id (UUID, PK)           │       │
│ amount (DECIMAL(12,2))  │       │
│ description (TEXT)      │       │
│ date (DATE)             │       │
│ type (ENUM)             │       │
│ category_id (UUID, FK)  │───────┘
│ created_at (TIMESTAMP)  │
│ updated_at (TIMESTAMP)  │
└─────────────────────────┘
```

**Relationship**: Each Transaction belongs to exactly one Category. Categories can have zero or many Transactions.

---

## Entity Definitions

### 1. Category Entity

Represents a classification for organizing transactions (e.g., "Food", "Transport", "Salary").

#### Attributes

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique identifier |
| `name` | VARCHAR(100) | NOT NULL, UNIQUE | Category name (e.g., "Food", "Healthcare") |
| `is_predefined` | BOOLEAN | NOT NULL, DEFAULT FALSE | TRUE for system categories, FALSE for user-created |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Audit timestamp |

#### Validations

- **Uniqueness**: Category names must be unique (case-insensitive enforced at application layer)
- **Immutability**: Predefined categories cannot be deleted (enforced at application layer)
- **Name length**: 1-100 characters

#### Seed Data (Predefined Categories)

Per spec FR-005, system provides these categories on initialization:

```sql
INSERT INTO categories (id, name, is_predefined) VALUES
  ('uuid-1', 'Food', TRUE),
  ('uuid-2', 'Transport', TRUE),
  ('uuid-3', 'Salary', TRUE),
  ('uuid-4', 'Entertainment', TRUE),
  ('uuid-5', 'Healthcare', TRUE),
  ('uuid-6', 'Shopping', TRUE),
  ('uuid-7', 'Bills', TRUE),
  ('uuid-8', 'Other', TRUE);
```

#### TypeORM Entity

```typescript
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, BaseEntity } from 'typeorm';

@Entity('categories')
export class Category extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'boolean', default: false })
  is_predefined: boolean;

  @CreateDateColumn()
  created_at: Date;
}
```

---

### 2. Transaction Entity

Represents a single financial transaction (income or expense).

#### Attributes

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Unique identifier |
| `amount` | DECIMAL(12,2) | NOT NULL, CHECK (amount > 0) | Transaction amount (max 9,999,999,999.99) |
| `description` | TEXT | NOT NULL | User-provided description/note |
| `date` | DATE | NOT NULL | Transaction date (not timestamp - day precision) |
| `type` | ENUM('income', 'expense') | NOT NULL | Transaction type |
| `category_id` | UUID | NOT NULL, FOREIGN KEY → categories(id) | Reference to category |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Record creation time (audit) |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP ON UPDATE | Last modification time |

#### Validations

- **Amount precision**: Exactly 2 decimal places (enforced by DECIMAL(12,2))
- **Amount range**: Must be positive (CHECK constraint)
- **Date validity**: Must be valid calendar date (PostgreSQL DATE type enforces)
- **Category existence**: Foreign key ensures valid category reference
- **Type enum**: Only 'income' or 'expense' allowed

#### Indexes

For performance optimization (dashboard queries, filtering):

```sql
CREATE INDEX idx_transactions_date ON transactions(date);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_category_id ON transactions(category_id);
CREATE INDEX idx_transactions_date_type ON transactions(date, type); -- Composite for dashboard
```

#### TypeORM Entity

```typescript
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, BaseEntity } from 'typeorm';
import { Category } from '../categories/entities/category.entity';

export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense'
}

@Entity('transactions')
export class Transaction extends BaseEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'decimal', precision: 12, scale: 2 })
  amount: string; // Returned as string to preserve precision

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'date' })
  date: Date;

  @Column({ type: 'enum', enum: TransactionType })
  type: TransactionType;

  @ManyToOne(() => Category, { eager: true, nullable: false })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
```

---

## Database Schema (PostgreSQL DDL)

### Migration Script

```sql
-- Migration: 001_create_tables
-- Date: 2026-01-03

-- Create transaction type enum
CREATE TYPE transaction_type AS ENUM ('income', 'expense');

-- Create categories table
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  is_predefined BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create transactions table
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  amount DECIMAL(12,2) NOT NULL CHECK (amount > 0),
  description TEXT NOT NULL,
  date DATE NOT NULL,
  type transaction_type NOT NULL,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_transactions_date ON transactions(date);
CREATE INDEX idx_transactions_type ON transactions(type);
CREATE INDEX idx_transactions_category_id ON transactions(category_id);
CREATE INDEX idx_transactions_date_type ON transactions(date, type);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at
BEFORE UPDATE ON transactions
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Insert predefined categories
INSERT INTO categories (id, name, is_predefined) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Food', TRUE),
  ('22222222-2222-2222-2222-222222222222', 'Transport', TRUE),
  ('33333333-3333-3333-3333-333333333333', 'Salary', TRUE),
  ('44444444-4444-4444-4444-444444444444', 'Entertainment', TRUE),
  ('55555555-5555-5555-5555-555555555555', 'Healthcare', TRUE),
  ('66666666-6666-6666-6666-666666666666', 'Shopping', TRUE),
  ('77777777-7777-7777-7777-777777777777', 'Bills', TRUE),
  ('88888888-8888-8888-8888-888888888888', 'Other', TRUE);

-- Grant permissions (if using specific user)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO expense_tracker_user;
```

---

## Calculated Views (Not Stored)

### Dashboard Summary

This is a **calculated view** generated by aggregating transactions, not a stored table.

#### Structure

```typescript
export interface DashboardSummary {
  period: 'day' | 'week' | 'month';
  start_date: Date;
  end_date: Date;
  total_income: string;      // DECIMAL as string
  total_expenses: string;    // DECIMAL as string
  net_balance: string;       // DECIMAL as string
  transaction_count: number;
  income_count: number;
  expense_count: number;
}
```

#### Calculation Query (Example: Month View)

```sql
SELECT
  'month' AS period,
  DATE_TRUNC('month', CURRENT_DATE) AS start_date,
  (DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month - 1 day')::DATE AS end_date,
  COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) AS total_income,
  COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) AS total_expenses,
  COALESCE(
    SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) -
    SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END),
    0
  ) AS net_balance,
  COUNT(*) AS transaction_count,
  COUNT(CASE WHEN type = 'income' THEN 1 END) AS income_count,
  COUNT(CASE WHEN type = 'expense' THEN 1 END) AS expense_count
FROM transactions
WHERE date >= DATE_TRUNC('month', CURRENT_DATE)
  AND date < DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month';
```

**Note**: Dashboard summary is **not cached**. Every request calculates fresh from transactions to ensure accuracy (Principle V: Auditability - calculations must be reproducible).

---

## Data Integrity Constraints Summary

| Constraint Type | Implementation | Constitution Principle |
|-----------------|----------------|------------------------|
| Decimal precision | DECIMAL(12,2) column type | I - Data Integrity |
| Amount positivity | CHECK (amount > 0) | I - Data Integrity |
| Category reference | FOREIGN KEY with ON DELETE RESTRICT | I - Data Integrity |
| Unique category names | UNIQUE constraint | I - Data Integrity |
| Type safety | ENUM('income', 'expense') | I - Data Integrity |
| Audit timestamps | created_at, updated_at | V - Auditability |
| No deletion | No DELETE endpoint (application layer) | V - Auditability |
| Validation | NOT NULL constraints | I - Data Integrity |

---

## Migration Strategy

### TypeORM Migration Commands

1. **Generate migration**:
   ```bash
   npm run migration:generate -- -n CreateInitialSchema
   ```

2. **Run migrations**:
   ```bash
   npm run migration:run
   ```

3. **Revert last migration** (if needed):
   ```bash
   npm run migration:revert
   ```

### Version Control

- All migrations committed to git
- Migration files named with timestamp prefix: `1704268800000-CreateInitialSchema.ts`
- Never modify executed migrations (create new migration instead)

---

## Constitution Alignment Verification

### ✅ Principle I: Data Integrity First

- ✅ DECIMAL(12,2) for amounts (no floating-point)
- ✅ CHECK constraint ensures positive amounts
- ✅ Foreign key enforces valid category references
- ✅ UNIQUE constraint on category names
- ✅ NOT NULL constraints prevent missing data
- ✅ Type-safe ENUMs for transaction type

### ✅ Principle V: Auditability & Traceability

- ✅ `created_at` timestamp on all entities
- ✅ `updated_at` timestamp on transactions (tracks category changes)
- ✅ No DELETE operations (preserved in application logic, not DB)
- ✅ UUID primary keys enable distributed traceability
- ✅ Dashboard calculations always derived from source data (no aggregates stored)

**Status**: Data model passes constitution check. Ready for contract generation.
