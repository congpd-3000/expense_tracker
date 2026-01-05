# API Contracts Overview

**Purpose**: Define REST API endpoints, request/response formats, and validation rules  
**Status**: Complete  
**Date**: 2026-01-03  
**Base URL**: `http://localhost:3000/api`

## Table of Contents

1. [Transactions API](./transactions-api.md) - US1, US4: Create, list, filter transactions
2. [Categories API](./categories-api.md) - US2: Manage categories
3. [Dashboard API](./dashboard-api.md) - US3: View summaries by time period
4. [Export API](./export-api.md) - US5: Export transactions to CSV

---

## Global Specifications

### Base URL

- **Development**: `http://localhost:3000/api`
- **Production**: TBD (single-user local deployment)

### Request Headers

```http
Content-Type: application/json
Accept: application/json
```

**Note**: No authentication headers required (single-user app per spec).

### Response Format

All successful responses follow this structure:

```json
{
  "data": <resource or array>,
  "message": "Success",
  "statusCode": 200
}
```

### Error Response Format

All error responses follow this structure:

```json
{
  "error": "Error Type",
  "message": "Human-readable error message" | ["Validation error 1", "Validation error 2"],
  "statusCode": 400
}
```

### HTTP Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful GET, PATCH operations |
| 201 | Created | Successful POST (resource created) |
| 400 | Bad Request | Validation errors, invalid input |
| 404 | Not Found | Resource doesn't exist |
| 500 | Internal Server Error | Unexpected server errors |

**Note**: 401/403 not used (no authentication).

---

## Common Data Types

### Transaction Object

```typescript
{
  "id": "uuid",
  "amount": "string",        // DECIMAL as string: "123.45"
  "description": "string",
  "date": "string",          // ISO 8601 date: "2026-01-03"
  "type": "income" | "expense",
  "category": {
    "id": "uuid",
    "name": "string",
    "is_predefined": boolean
  },
  "created_at": "string",    // ISO 8601 datetime
  "updated_at": "string"     // ISO 8601 datetime
}
```

### Category Object

```typescript
{
  "id": "uuid",
  "name": "string",
  "is_predefined": boolean,
  "created_at": "string"     // ISO 8601 datetime
}
```

### Dashboard Summary Object

```typescript
{
  "period": "day" | "week" | "month",
  "start_date": "string",    // ISO 8601 date
  "end_date": "string",      // ISO 8601 date
  "total_income": "string",  // DECIMAL as string
  "total_expenses": "string",
  "net_balance": "string",
  "transaction_count": number,
  "income_count": number,
  "expense_count": number
}
```

---

## Validation Rules (Global)

### Amount Validation

- **Type**: String (to preserve decimal precision)
- **Format**: Decimal with max 2 decimal places
- **Range**: Must be > 0
- **Max value**: 9999999999.99 (fits in DECIMAL(12,2))
- **Examples**:
  - ✅ Valid: `"100"`, `"100.5"`, `"100.50"`, `"0.01"`
  - ❌ Invalid: `"-50"`, `"0"`, `"100.555"`, `"not-a-number"`

### Date Validation

- **Type**: String
- **Format**: ISO 8601 date `YYYY-MM-DD`
- **Examples**:
  - ✅ Valid: `"2026-01-03"`, `"2025-12-31"`
  - ❌ Invalid: `"03-01-2026"`, `"2026/01/03"`, `"invalid"`

### UUID Validation

- **Type**: String
- **Format**: UUID v4
- **Example**: `"550e8400-e29b-41d4-a716-446655440000"`

---

## API Endpoint Summary

| Endpoint | Method | Purpose | User Story |
|----------|--------|---------|------------|
| `/transactions` | GET | List all transactions (with filters) | US1, US4 |
| `/transactions` | POST | Create new transaction | US1 |
| `/transactions/:id` | GET | Get single transaction | US1 |
| `/transactions/:id/category` | PATCH | Update transaction category | US2 |
| `/transactions/export` | GET | Export to CSV | US5 |
| `/categories` | GET | List all categories | US2 |
| `/categories` | POST | Create custom category | US2 |
| `/dashboard/summary` | GET | Get dashboard summary | US3 |

---

## Error Handling Examples

### Validation Error (400)

**Request**:
```http
POST /api/transactions
Content-Type: application/json

{
  "amount": "-50",
  "description": "",
  "date": "invalid-date",
  "type": "invalid-type",
  "category_id": "not-a-uuid"
}
```

**Response**:
```json
{
  "error": "Validation Failed",
  "message": [
    "amount must be a positive number",
    "description should not be empty",
    "date must be a valid ISO 8601 date string",
    "type must be one of: income, expense",
    "category_id must be a UUID"
  ],
  "statusCode": 400
}
```

### Not Found Error (404)

**Request**:
```http
GET /api/transactions/99999999-9999-9999-9999-999999999999
```

**Response**:
```json
{
  "error": "Not Found",
  "message": "Transaction with ID 99999999-9999-9999-9999-999999999999 not found",
  "statusCode": 404
}
```

### Server Error (500)

**Response**:
```json
{
  "error": "Internal Server Error",
  "message": "An unexpected error occurred. Please try again later.",
  "statusCode": 500
}
```

---

## Constitution Alignment

### Principle I: Data Integrity First
- ✅ Amount returned as string to preserve decimal precision
- ✅ Validation enforced on all inputs
- ✅ Date format standardized (ISO 8601)

### Principle III: Privacy & Security
- ✅ Input validation prevents injection attacks
- ✅ Error messages don't leak sensitive data
- ✅ No authentication = simplified security model for single-user

### Principle V: Auditability & Traceability
- ✅ All responses include timestamps (created_at, updated_at)
- ✅ Transaction IDs enable tracking across requests
- ✅ No deletion endpoint (transactions are immutable)

---

## Testing

All API contracts MUST have corresponding contract tests (Supertest). See individual contract files for test scenarios.

**Next**: Review individual contract files for detailed endpoint specifications.
