# Research: Expense Tracker Technology Stack

**Purpose**: Document technology decisions, best practices, and rationale for React + NestJS + PostgreSQL stack  
**Status**: Complete  
**Date**: 2026-01-03

## Overview

This document consolidates research findings for implementing the expense tracker application with the specified technology stack. All unknowns from Technical Context have been resolved.

---

## 1. Decimal Precision for Financial Calculations

### Decision

Use **PostgreSQL DECIMAL(12,2)** for storage and **Decimal.js** library for JavaScript calculations.

### Rationale

- **Problem**: JavaScript's native `Number` type uses IEEE 754 floating-point, which causes precision errors in financial calculations (e.g., `0.1 + 0.2 !== 0.3`)
- **Solution**: 
  - PostgreSQL `DECIMAL(12,2)` stores exact decimal values (12 total digits, 2 after decimal point)
  - Supports amounts up to 9,999,999,999.99 (10 billion)
  - Decimal.js in frontend/backend ensures precision during calculations
- **Alternatives considered**:
  - Store as integer cents: Rejected - less readable, error-prone conversion
  - Native Number: Rejected - violates Constitution Principle I (Data Integrity)
  - BigDecimal libraries: Decimal.js chosen for simplicity and wide adoption

### Implementation

**Backend (TypeORM Entity)**:
```typescript
@Column({ type: 'decimal', precision: 12, scale: 2 })
amount: string; // TypeORM returns DECIMAL as string to preserve precision
```

**Backend (Service Calculations)**:
```typescript
import Decimal from 'decimal.js';

const totalIncome = transactions
  .filter(t => t.type === 'income')
  .reduce((sum, t) => sum.plus(new Decimal(t.amount)), new Decimal(0));
```

**Frontend (Display & Calculation)**:
```typescript
import Decimal from 'decimal.js';

const netBalance = new Decimal(totalIncome).minus(new Decimal(totalExpenses));
const formatted = netBalance.toFixed(2); // Always 2 decimal places
```

---

## 2. TypeORM Best Practices for NestJS

### Decision

Use **TypeORM 0.3.x** with Active Record pattern for entities, Repository pattern for complex queries.

### Rationale

- **TypeORM 0.3.x** is the latest stable version with better TypeScript support
- **Active Record** for simple CRUD: `transaction.save()`, `Category.find()`
- **Repository Pattern** for complex queries (dashboard aggregations, filtered searches)
- **Migrations**: Track schema changes, essential for auditability (Principle V)

### Key Practices

1. **Entity Definitions**:
   ```typescript
   @Entity('transactions')
   export class Transaction extends BaseEntity {
     @PrimaryGeneratedColumn('uuid')
     id: string;
     
     @Column({ type: 'decimal', precision: 12, scale: 2 })
     amount: string;
     
     @Column({ type: 'enum', enum: TransactionType })
     type: TransactionType; // 'income' | 'expense'
     
     @ManyToOne(() => Category, { eager: true })
     @JoinColumn({ name: 'category_id' })
     category: Category;
     
     @CreateDateColumn()
     created_at: Date;
   }
   ```

2. **Migrations**:
   ```bash
   npm run migration:generate -- -n CreateTransactionsTable
   npm run migration:run
   ```

3. **Validation**: Use `class-validator` decorators in DTOs, not entities
   ```typescript
   export class CreateTransactionDto {
     @IsPositive()
     @IsDecimal({ decimal_digits: '2', force_decimal: false })
     amount: string;
     
     @IsEnum(TransactionType)
     type: TransactionType;
   }
   ```

### Alternatives Considered

- **Prisma**: Modern, type-safe, but adds abstraction complexity. TypeORM chosen for NestJS native integration
- **Raw SQL**: Rejected - TypeORM provides migration tracking, entity relationships, type safety

---

## 3. React State Management

### Decision

Use **React Hooks (useState, useEffect)** with **custom hooks** for API calls. No global state library.

### Rationale

- **Simplicity**: Single-user app, limited shared state across components
- **Custom hooks** encapsulate data fetching logic:
  ```typescript
  export function useTransactions(filters?: FilterParams) {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    
    useEffect(() => {
      transactionService.getAll(filters).then(setTransactions);
    }, [filters]);
    
    return { transactions, loading };
  }
  ```
- **Props drilling acceptable**: Max 2-3 component depth

### Alternatives Considered

- **Redux/Zustand**: Over-engineering for single-user app with simple data flow
- **React Query**: Good for caching, but adds complexity. May consider for Phase 2 if performance issues arise
- **Context API**: Unnecessary for this scale

---

## 4. REST API Design Patterns

### Decision

Follow **RESTful conventions** with **NestJS controllers**, resource-based routes, standard HTTP methods.

### Patterns

| Resource | HTTP Method | Route | Purpose |
|----------|-------------|-------|---------|
| Transactions | GET | `/transactions` | List all (with query params for filters) |
| Transactions | POST | `/transactions` | Create new |
| Transactions | GET | `/transactions/:id` | Get one |
| Transactions | PATCH | `/transactions/:id/category` | Update category only |
| Categories | GET | `/categories` | List all |
| Categories | POST | `/categories` | Create custom category |
| Dashboard | GET | `/dashboard/summary?period=month` | Get aggregated summary |
| Export | GET | `/transactions/export?format=csv` | Export as CSV |

### Best Practices

1. **Query params for filtering**: `/transactions?category=Food&type=expense&from=2026-01-01`
2. **Enums for type safety**: `period` query param accepts only `day`, `week`, `month`
3. **DTO validation**: All request bodies validated via `ValidationPipe`
4. **Standard responses**:
   ```typescript
   {
     "data": { ... },
     "message": "Success",
     "statusCode": 200
   }
   ```
5. **Error responses**:
   ```typescript
   {
     "error": "Validation failed",
     "message": ["amount must be positive"],
     "statusCode": 400
   }
   ```

### Alternatives Considered

- **GraphQL**: Over-engineering for simple CRUD + aggregations
- **gRPC**: Rejected per user constraint "Simple REST APIs"

---

## 5. Date Range Calculations

### Decision

Use **date-fns** library for date manipulation in both frontend and backend.

### Rationale

- **Consistent behavior**: Same library ensures consistent date logic across stack
- **Timezone handling**: Use `startOfDay`, `endOfDay`, `startOfWeek`, `endOfWeek`, `startOfMonth`, `endOfMonth`
- **No moment.js**: Deprecated, date-fns is lighter and tree-shakeable

### Implementation

**Week calculation (Monday start)**:
```typescript
import { startOfWeek, endOfWeek } from 'date-fns';

const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 }); // 1 = Monday
const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
```

**Dashboard query**:
```typescript
const transactions = await transactionRepo
  .createQueryBuilder('t')
  .where('t.date >= :start AND t.date <= :end', { start: weekStart, end: weekEnd })
  .getMany();
```

### Alternatives Considered

- **Luxon**: More features, but heavier. date-fns sufficient for this use case
- **Day.js**: Similar to date-fns, but date-fns has better TypeScript support

---

## 6. CSV Export Implementation

### Decision

**Backend generates CSV**, frontend triggers download via API call.

### Rationale

- **Backend responsibility**: Ensures consistent formatting, handles large datasets
- **Streaming for scalability**: NestJS Response streaming if >10k records (Phase 2 optimization)
- **Current approach**: Build CSV string in memory for <10k transactions (meets SC-006: <5s for 10k)

### Implementation

**Backend**:
```typescript
@Get('export')
async exportCsv(@Query() filters: FilterTransactionDto, @Res() res: Response) {
  const transactions = await this.transactionsService.findAll(filters);
  
  const csv = [
    'Date,Description,Amount,Type,Category',
    ...transactions.map(t => 
      `${t.date},${t.description},${t.amount},${t.type},${t.category.name}`
    )
  ].join('\n');
  
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv');
  res.send(csv);
}
```

**Frontend**:
```typescript
export async function exportToCSV(filters?: FilterParams) {
  const response = await api.get('/transactions/export', { 
    params: filters,
    responseType: 'blob' 
  });
  
  // Show data sensitivity warning (FR-019)
  if (confirm('This file contains sensitive financial data. Store securely.')) {
    const url = window.URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = `transactions_${new Date().toISOString()}.csv`;
    link.click();
  }
}
```

### Alternatives Considered

- **Frontend CSV generation**: Rejected - requires fetching all data to client, not efficient for large datasets
- **Streaming**: Deferred to Phase 2 if performance issues arise

---

## 7. Input Validation Strategy

### Decision

**Layered validation**: Frontend (UX), Backend (Security), Database (Integrity).

### Layers

1. **Frontend (React)**:
   - HTML5 input types: `<input type="number" step="0.01">`
   - Client-side validation before API call
   - Purpose: Immediate user feedback, better UX

2. **Backend (NestJS)**:
   - `class-validator` decorators on DTOs
   - `ValidationPipe` globally enabled
   - Purpose: Security (never trust client), consistent business rules

3. **Database (PostgreSQL)**:
   - NOT NULL constraints
   - CHECK constraints: `amount > 0`
   - Foreign key constraints: `category_id` references `categories(id)`
   - Purpose: Data integrity (Principle I)

### Example

**Frontend Form**:
```typescript
<input 
  type="number" 
  step="0.01" 
  min="0.01" 
  required 
  onChange={(e) => setAmount(e.target.value)}
/>
```

**Backend DTO**:
```typescript
export class CreateTransactionDto {
  @IsNotEmpty()
  @IsDecimal({ decimal_digits: '2' })
  @Min(0.01)
  amount: string;
  
  @IsNotEmpty()
  @IsDateString()
  date: string;
  
  @IsEnum(TransactionType)
  type: TransactionType;
  
  @IsUUID()
  categoryId: string;
}
```

**Database Migration**:
```typescript
await queryRunner.query(`
  CREATE TABLE transactions (
    ...
    amount DECIMAL(12,2) NOT NULL CHECK (amount > 0),
    category_id UUID NOT NULL REFERENCES categories(id),
    ...
  )
`);
```

---

## 8. Testing Strategy

### Decision

**Test pyramid**: Unit tests (most), Integration tests (moderate), E2E tests (few, optional).

### Test Types

1. **Backend Unit Tests** (Jest):
   - Service methods (decimal calculations, business logic)
   - Example: Dashboard summary calculation
   ```typescript
   describe('DashboardService', () => {
     it('calculates net balance correctly', () => {
       const summary = service.calculate(mockTransactions);
       expect(summary.netBalance).toBe('450.00'); // String for precision
     });
   });
   ```

2. **Backend Contract Tests** (Supertest):
   - API endpoints match specification
   - Example: POST /transactions returns 201 with created transaction
   ```typescript
   it('POST /transactions creates transaction', async () => {
     return request(app.getHttpServer())
       .post('/transactions')
       .send(validTransactionDto)
       .expect(201)
       .expect((res) => {
         expect(res.body.data).toHaveProperty('id');
       });
   });
   ```

3. **Frontend Unit Tests** (Vitest + React Testing Library):
   - Utility functions (decimal.ts, dateHelpers.ts)
   - Component rendering with mocked data
   ```typescript
   it('formats amount with 2 decimal places', () => {
     expect(formatAmount('123.5')).toBe('123.50');
   });
   ```

4. **Integration Tests**:
   - Full transaction creation flow (API + DB)
   - Dashboard calculation from real DB data
   ```typescript
   it('dashboard reflects newly created transaction', async () => {
     await transactionService.create(dto);
     const summary = await dashboardService.getSummary('month');
     expect(summary.totalExpenses).toBe('100.00');
   });
   ```

5. **E2E Tests** (Playwright - Optional Phase 2):
   - Full user journey: Create transaction → View dashboard → Export CSV

### Test-First Workflow (Principle IV)

Per constitution, tests MUST be written before implementation:

1. Write failing test for feature
2. Get user approval (via PR or review)
3. Implement feature to pass test
4. Refactor if needed

---

## 9. Development Environment Setup

### Decision

Use **Docker Compose** for PostgreSQL, **npm workspaces** for monorepo management (optional), **separate package.json** for simplicity.

### Docker Compose

```yaml
version: '3.8'
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: expense_tracker
      POSTGRES_USER: dev
      POSTGRES_PASSWORD: dev123
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./docker/postgres/init.sql:/docker-entrypoint-initdb.d/init.sql
  
  pgadmin:
    image: dpage/pgadmin4
    environment:
      PGADMIN_DEFAULT_EMAIL: admin@expense.com
      PGADMIN_DEFAULT_PASSWORD: admin
    ports:
      - "5050:80"

volumes:
  pgdata:
```

### Environment Variables

**Backend `.env`**:
```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=dev
DATABASE_PASSWORD=dev123
DATABASE_NAME=expense_tracker
PORT=3000
```

**Frontend `.env`**:
```env
VITE_API_BASE_URL=http://localhost:3000/api
```

### Alternatives Considered

- **Local PostgreSQL installation**: Rejected - Docker ensures consistency across dev environments
- **SQLite for development**: Rejected - Want production parity (DECIMAL type behavior)

---

## 10. Offline Capability

### Decision

**Phase 1**: Read-only offline mode with localStorage caching. **Phase 2**: Full offline with sync (deferred).

### Rationale

- **Spec SC-008**: "Application works offline with all core features"
- **Constraint**: Single-user, local device makes full sync complex
- **MVP approach**: Cache data in localStorage for viewing when offline

### Implementation (Phase 1)

```typescript
// In API service wrapper
export async function getTransactions(filters?: FilterParams) {
  try {
    const response = await api.get('/transactions', { params: filters });
    localStorage.setItem('transactions_cache', JSON.stringify(response.data));
    return response.data;
  } catch (error) {
    if (!navigator.onLine) {
      const cached = localStorage.getItem('transactions_cache');
      return cached ? JSON.parse(cached) : [];
    }
    throw error;
  }
}
```

### Future Enhancement (Phase 2)

- IndexedDB for larger datasets
- Sync queue for offline-created transactions
- Conflict resolution (unlikely for single-user, but good practice)

---

## Summary Table

| Unknown/Decision | Technology Choice | Rationale |
|------------------|-------------------|-----------|
| Decimal precision | PostgreSQL DECIMAL(12,2) + Decimal.js | Financial accuracy, no floating-point errors |
| ORM | TypeORM 0.3.x | NestJS native support, migrations, type safety |
| State management | React Hooks + Custom Hooks | Simple, no over-engineering |
| API design | RESTful with resource routes | Standard, simple, meets requirements |
| Date handling | date-fns | Consistent across stack, lightweight |
| CSV export | Backend generation | Scalable, consistent formatting |
| Validation | Frontend + Backend + Database | Layered defense, UX + Security + Integrity |
| Testing | Jest + Supertest + Vitest | Test pyramid, matches stack |
| Dev environment | Docker Compose | Consistent, reproducible |
| Offline support | localStorage caching (Phase 1) | Meets spec, pragmatic for MVP |

---

## Constitution Alignment Re-check

All research decisions align with constitution principles:

- ✅ **Principle I (Data Integrity)**: DECIMAL type, Decimal.js, database constraints, validation layers
- ✅ **Principle II (User-Story Driven)**: API endpoints map directly to user stories
- ✅ **Principle III (Privacy & Security)**: Input validation, no amount logging, data sensitivity warnings
- ✅ **Principle IV (Test-First)**: Clear testing strategy with test-first workflow
- ✅ **Principle V (Auditability)**: Migrations tracked, timestamps on entities, no deletion endpoints

**Status**: All unknowns resolved. Ready for Phase 1 (Data Model + Contracts).
