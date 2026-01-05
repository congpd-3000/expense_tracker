# Transactions API Contract

**Base Path**: `/api/transactions`  
**User Stories**: US1 (Create and Manage Transactions), US4 (Filter and Search)

---

## Endpoints

### 1. Create Transaction

**Endpoint**: `POST /api/transactions`  
**Purpose**: Create a new transaction (income or expense)  
**User Story**: US1

#### Request Body

```json
{
  "amount": "string",        // Required, decimal, >0, max 2 decimal places
  "description": "string",   // Required, non-empty
  "date": "string",          // Required, ISO 8601 date format YYYY-MM-DD
  "type": "income" | "expense",  // Required
  "category_id": "string"    // Required, valid UUID of existing category
}
```

#### Response (201 Created)

```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "amount": "50000.00",
    "description": "Lunch at restaurant",
    "date": "2026-01-03",
    "type": "expense",
    "category": {
      "id": "11111111-1111-1111-1111-111111111111",
      "name": "Food",
      "is_predefined": true
    },
    "created_at": "2026-01-03T10:30:00.000Z",
    "updated_at": "2026-01-03T10:30:00.000Z"
  },
  "message": "Transaction created successfully",
  "statusCode": 201
}
```

#### Validation Rules

| Field | Rules | Error Messages |
|-------|-------|----------------|
| `amount` | Required, positive decimal, max 2 decimals | "amount must be a positive number", "amount must have at most 2 decimal places" |
| `description` | Required, non-empty | "description should not be empty" |
| `date` | Required, ISO 8601 date | "date must be a valid ISO 8601 date string" |
| `type` | Required, enum | "type must be one of: income, expense" |
| `category_id` | Required, valid UUID, category exists | "category_id must be a UUID", "Category not found" |

#### Error Responses

**400 Bad Request** (Validation failure):
```json
{
  "error": "Validation Failed",
  "message": ["amount must be a positive number"],
  "statusCode": 400
}
```

**404 Not Found** (Invalid category_id):
```json
{
  "error": "Not Found",
  "message": "Category with ID xyz not found",
  "statusCode": 404
}
```

#### Contract Test Scenarios

```typescript
describe('POST /transactions', () => {
  it('creates transaction with valid data', async () => {
    const dto = {
      amount: '100.50',
      description: 'Grocery shopping',
      date: '2026-01-03',
      type: 'expense',
      category_id: validCategoryId
    };
    
    return request(app)
      .post('/api/transactions')
      .send(dto)
      .expect(201)
      .expect(res => {
        expect(res.body.data).toHaveProperty('id');
        expect(res.body.data.amount).toBe('100.50');
        expect(res.body.data.type).toBe('expense');
      });
  });

  it('rejects negative amount', async () => {
    const dto = { ...validDto, amount: '-50' };
    return request(app)
      .post('/api/transactions')
      .send(dto)
      .expect(400);
  });

  it('rejects invalid category_id', async () => {
    const dto = { ...validDto, category_id: 'nonexistent-uuid' };
    return request(app)
      .post('/api/transactions')
      .send(dto)
      .expect(404);
  });
});
```

---

### 2. List Transactions

**Endpoint**: `GET /api/transactions`  
**Purpose**: Retrieve all transactions with optional filters  
**User Stories**: US1 (list all), US4 (filter and search)

#### Query Parameters

| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `category_id` | UUID | No | Filter by category | `?category_id=11111111-1111-1111-1111-111111111111` |
| `type` | enum | No | Filter by type | `?type=expense` |
| `date_from` | date | No | Start of date range (ISO 8601) | `?date_from=2026-01-01` |
| `date_to` | date | No | End of date range (ISO 8601) | `?date_to=2026-01-31` |
| `search` | string | No | Search in description (case-insensitive) | `?search=coffee` |
| `sort` | enum | No | Sort order: `date_asc`, `date_desc`, `amount_asc`, `amount_desc` | `?sort=date_desc` |
| `limit` | number | No | Pagination limit (default: 100) | `?limit=50` |
| `offset` | number | No | Pagination offset (default: 0) | `?offset=50` |

#### Filter Combination

Multiple filters use **AND logic**. Example:
```
GET /api/transactions?category_id=xxx&type=expense&date_from=2026-01-01&search=lunch
```
Returns: Expenses in category xxx, from Jan 1st onwards, with "lunch" in description.

#### Response (200 OK)

```json
{
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "amount": "50000.00",
      "description": "Lunch at restaurant",
      "date": "2026-01-03",
      "type": "expense",
      "category": {
        "id": "11111111-1111-1111-1111-111111111111",
        "name": "Food",
        "is_predefined": true
      },
      "created_at": "2026-01-03T10:30:00.000Z",
      "updated_at": "2026-01-03T10:30:00.000Z"
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "amount": "3000000.00",
      "description": "Monthly salary",
      "date": "2026-01-01",
      "type": "income",
      "category": {
        "id": "33333333-3333-3333-3333-333333333333",
        "name": "Salary",
        "is_predefined": true
      },
      "created_at": "2026-01-01T00:00:00.000Z",
      "updated_at": "2026-01-01T00:00:00.000Z"
    }
  ],
  "message": "Transactions retrieved successfully",
  "statusCode": 200,
  "meta": {
    "total": 2,
    "limit": 100,
    "offset": 0
  }
}
```

#### Empty Result

When no transactions match filters:

```json
{
  "data": [],
  "message": "No transactions found",
  "statusCode": 200,
  "meta": {
    "total": 0,
    "limit": 100,
    "offset": 0
  }
}
```

#### Contract Test Scenarios

```typescript
describe('GET /transactions', () => {
  it('returns all transactions', async () => {
    return request(app)
      .get('/api/transactions')
      .expect(200)
      .expect(res => {
        expect(Array.isArray(res.body.data)).toBe(true);
        expect(res.body.meta).toHaveProperty('total');
      });
  });

  it('filters by category', async () => {
    return request(app)
      .get(`/api/transactions?category_id=${foodCategoryId}`)
      .expect(200)
      .expect(res => {
        res.body.data.forEach(t => {
          expect(t.category.id).toBe(foodCategoryId);
        });
      });
  });

  it('filters by type', async () => {
    return request(app)
      .get('/api/transactions?type=expense')
      .expect(200)
      .expect(res => {
        res.body.data.forEach(t => {
          expect(t.type).toBe('expense');
        });
      });
  });

  it('filters by date range', async () => {
    return request(app)
      .get('/api/transactions?date_from=2026-01-01&date_to=2026-01-31')
      .expect(200)
      .expect(res => {
        res.body.data.forEach(t => {
          const date = new Date(t.date);
          expect(date >= new Date('2026-01-01')).toBe(true);
          expect(date <= new Date('2026-01-31')).toBe(true);
        });
      });
  });

  it('searches by description (case-insensitive)', async () => {
    return request(app)
      .get('/api/transactions?search=coffee')
      .expect(200)
      .expect(res => {
        res.body.data.forEach(t => {
          expect(t.description.toLowerCase()).toContain('coffee');
        });
      });
  });

  it('combines multiple filters with AND logic', async () => {
    return request(app)
      .get(`/api/transactions?type=expense&category_id=${foodCategoryId}&search=lunch`)
      .expect(200)
      .expect(res => {
        res.body.data.forEach(t => {
          expect(t.type).toBe('expense');
          expect(t.category.id).toBe(foodCategoryId);
          expect(t.description.toLowerCase()).toContain('lunch');
        });
      });
  });

  it('returns empty array when no matches', async () => {
    return request(app)
      .get('/api/transactions?search=nonexistent-keyword')
      .expect(200)
      .expect(res => {
        expect(res.body.data).toEqual([]);
        expect(res.body.meta.total).toBe(0);
      });
  });
});
```

---

### 3. Get Single Transaction

**Endpoint**: `GET /api/transactions/:id`  
**Purpose**: Retrieve a specific transaction by ID  
**User Story**: US1

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID | Transaction ID |

#### Response (200 OK)

```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "amount": "50000.00",
    "description": "Lunch at restaurant",
    "date": "2026-01-03",
    "type": "expense",
    "category": {
      "id": "11111111-1111-1111-1111-111111111111",
      "name": "Food",
      "is_predefined": true
    },
    "created_at": "2026-01-03T10:30:00.000Z",
    "updated_at": "2026-01-03T10:30:00.000Z"
  },
  "message": "Transaction retrieved successfully",
  "statusCode": 200
}
```

#### Error Responses

**404 Not Found** (Transaction doesn't exist):
```json
{
  "error": "Not Found",
  "message": "Transaction with ID 550e8400-e29b-41d4-a716-446655440000 not found",
  "statusCode": 404
}
```

#### Contract Test Scenarios

```typescript
describe('GET /transactions/:id', () => {
  it('returns transaction by ID', async () => {
    return request(app)
      .get(`/api/transactions/${existingTransactionId}`)
      .expect(200)
      .expect(res => {
        expect(res.body.data.id).toBe(existingTransactionId);
      });
  });

  it('returns 404 for nonexistent ID', async () => {
    return request(app)
      .get('/api/transactions/99999999-9999-9999-9999-999999999999')
      .expect(404);
  });
});
```

---

### 4. Update Transaction Category

**Endpoint**: `PATCH /api/transactions/:id/category`  
**Purpose**: Update the category of an existing transaction  
**User Story**: US2

**Note**: This is the ONLY allowed modification to transactions (per Constitution Principle I - immutability).

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `id` | UUID | Transaction ID |

#### Request Body

```json
{
  "category_id": "string"    // Required, valid UUID of existing category
}
```

#### Response (200 OK)

```json
{
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "amount": "50000.00",
    "description": "Lunch at restaurant",
    "date": "2026-01-03",
    "type": "expense",
    "category": {
      "id": "55555555-5555-5555-5555-555555555555",
      "name": "Healthcare",
      "is_predefined": true
    },
    "created_at": "2026-01-03T10:30:00.000Z",
    "updated_at": "2026-01-03T11:45:00.000Z"  // Updated timestamp
  },
  "message": "Transaction category updated successfully",
  "statusCode": 200
}
```

#### Validation Rules

| Field | Rules | Error Messages |
|-------|-------|----------------|
| `category_id` | Required, valid UUID, category exists | "category_id must be a UUID", "Category not found" |

#### Error Responses

**404 Not Found** (Transaction or category doesn't exist):
```json
{
  "error": "Not Found",
  "message": "Transaction with ID xyz not found",
  "statusCode": 404
}
```

#### Contract Test Scenarios

```typescript
describe('PATCH /transactions/:id/category', () => {
  it('updates transaction category', async () => {
    const newCategoryId = '55555555-5555-5555-5555-555555555555';
    
    return request(app)
      .patch(`/api/transactions/${transactionId}/category`)
      .send({ category_id: newCategoryId })
      .expect(200)
      .expect(res => {
        expect(res.body.data.category.id).toBe(newCategoryId);
        expect(new Date(res.body.data.updated_at)).toBeAfter(
          new Date(res.body.data.created_at)
        );
      });
  });

  it('rejects invalid category_id', async () => {
    return request(app)
      .patch(`/api/transactions/${transactionId}/category`)
      .send({ category_id: 'nonexistent-uuid' })
      .expect(404);
  });

  it('returns 404 for nonexistent transaction', async () => {
    return request(app)
      .patch('/api/transactions/99999999-9999-9999-9999-999999999999/category')
      .send({ category_id: validCategoryId })
      .expect(404);
  });
});
```

---

## Performance Requirements

Per Technical Context:

- **API response time**: <200ms p95 for all CRUD operations
- **List transactions**: Should handle 10,000 transactions efficiently with database indexes

## Security Considerations

- Input validation via `class-validator` decorators
- Parameterized queries via TypeORM (SQL injection prevention)
- No amount values in logs (log transaction IDs only)
- CORS configured for localhost in development

## Constitution Alignment

- ✅ **Principle I (Data Integrity)**: Amount as string preserves precision, validation enforced
- ✅ **Principle II (User-Story Driven)**: Endpoints map directly to US1, US2, US4
- ✅ **Principle III (Privacy & Security)**: Input validation, no sensitive data in errors
- ✅ **Principle V (Auditability)**: Timestamps tracked, only category updates allowed
