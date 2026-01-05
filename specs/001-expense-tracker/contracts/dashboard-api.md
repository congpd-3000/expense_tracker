# Dashboard API Contract

**Base Path**: `/api/dashboard`  
**User Story**: US3 (View Dashboard with Time Filters)

---

## Endpoints

### Get Dashboard Summary

**Endpoint**: `GET /api/dashboard/summary`  
**Purpose**: Retrieve aggregated financial summary for selected time period

#### Query Parameters

| Parameter | Type | Required | Description | Default |
|-----------|------|----------|-------------|---------|
| `period` | enum | No | Time period: `day`, `week`, `month` | `month` |

#### Period Definitions

- **day**: Current calendar day (00:00:00 to 23:59:59 today)
- **week**: Current week starting Monday (per spec FR-011)
- **month**: Current calendar month (1st to last day)

#### Response (200 OK)

```json
{
  "data": {
    "period": "month",
    "start_date": "2026-01-01",
    "end_date": "2026-01-31",
    "total_income": "3000000.00",
    "total_expenses": "1250000.00",
    "net_balance": "1750000.00",
    "transaction_count": 42,
    "income_count": 2,
    "expense_count": 40
  },
  "message": "Dashboard summary retrieved successfully",
  "statusCode": 200
}
```

#### Empty Period Response

When no transactions exist for the period:

```json
{
  "data": {
    "period": "day",
    "start_date": "2026-01-03",
    "end_date": "2026-01-03",
    "total_income": "0.00",
    "total_expenses": "0.00",
    "net_balance": "0.00",
    "transaction_count": 0,
    "income_count": 0,
    "expense_count": 0
  },
  "message": "No transactions for this period",
  "statusCode": 200
}
```

#### Validation Rules

| Field | Rules | Error Messages |
|-------|-------|----------------|
| `period` | Optional, enum | "period must be one of: day, week, month" |

#### Error Responses

**400 Bad Request** (Invalid period):
```json
{
  "error": "Validation Failed",
  "message": ["period must be one of: day, week, month"],
  "statusCode": 400
}
```

---

## Calculation Logic

### Total Income
```sql
SUM(amount) WHERE type = 'income' AND date >= start_date AND date <= end_date
```

### Total Expenses
```sql
SUM(amount) WHERE type = 'expense' AND date >= start_date AND date <= end_date
```

### Net Balance
```
total_income - total_expenses
```

**Important**: All calculations use PostgreSQL's DECIMAL type to preserve precision (Constitution Principle I).

---

## Contract Test Scenarios

```typescript
describe('GET /dashboard/summary', () => {
  beforeEach(async () => {
    // Create test transactions
    await createTransaction({ type: 'income', amount: '1000', date: '2026-01-05' });
    await createTransaction({ type: 'expense', amount: '300', date: '2026-01-05' });
    await createTransaction({ type: 'expense', amount: '200', date: '2026-01-05' });
  });

  it('calculates monthly summary correctly', async () => {
    return request(app)
      .get('/api/dashboard/summary?period=month')
      .expect(200)
      .expect(res => {
        expect(res.body.data.total_income).toBe('1000.00');
        expect(res.body.data.total_expenses).toBe('500.00');
        expect(res.body.data.net_balance).toBe('500.00');
        expect(res.body.data.transaction_count).toBe(3);
      });
  });

  it('calculates daily summary correctly', async () => {
    return request(app)
      .get('/api/dashboard/summary?period=day')
      .expect(200)
      .expect(res => {
        const data = res.body.data;
        expect(data.start_date).toBe(data.end_date); // Same day
      });
  });

  it('calculates weekly summary correctly (Monday start)', async () => {
    return request(app)
      .get('/api/dashboard/summary?period=week')
      .expect(200)
      .expect(res => {
        const startDate = new Date(res.body.data.start_date);
        expect(startDate.getDay()).toBe(1); // Monday = 1
      });
  });

  it('returns zeros for period with no transactions', async () => {
    await clearAllTransactions();
    
    return request(app)
      .get('/api/dashboard/summary?period=month')
      .expect(200)
      .expect(res => {
        expect(res.body.data.total_income).toBe('0.00');
        expect(res.body.data.total_expenses).toBe('0.00');
        expect(res.body.data.net_balance).toBe('0.00');
        expect(res.body.data.transaction_count).toBe(0);
      });
  });

  it('handles net balance when income equals expenses', async () => {
    await createTransaction({ type: 'income', amount: '500', date: '2026-01-05' });
    await createTransaction({ type: 'expense', amount: '500', date: '2026-01-05' });
    
    return request(app)
      .get('/api/dashboard/summary?period=month')
      .expect(200)
      .expect(res => {
        expect(res.body.data.net_balance).toBe('0.00');
      });
  });

  it('rejects invalid period', async () => {
    return request(app)
      .get('/api/dashboard/summary?period=invalid')
      .expect(400);
  });
});
```

---

## Performance Requirements

- **Response time**: <1 second for 10,000 transactions (spec SC-002)
- **Optimization**: Use database aggregation (SUM) rather than fetching all transactions and calculating in application layer
- **Indexes**: Composite index on `(date, type)` for efficient filtering

---

## Date Range Calculations

**Week Start (Monday)**:
```typescript
import { startOfWeek, endOfWeek } from 'date-fns';

const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
```

**Month Range**:
```typescript
import { startOfMonth, endOfMonth } from 'date-fns';

const monthStart = startOfMonth(new Date());
const monthEnd = endOfMonth(new Date());
```

---

## Constitution Alignment

- ✅ **Principle I (Data Integrity)**: DECIMAL calculations, no rounding errors (FR-021)
- ✅ **Principle II (User-Story Driven)**: Directly implements US3 requirements
- ✅ **Principle V (Auditability)**: Calculations reproducible from raw data (no caching)

**Note**: Dashboard does NOT cache aggregates. Every request recalculates from transactions table to ensure accuracy.
