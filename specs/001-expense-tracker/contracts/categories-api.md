# Categories API Contract

**Base Path**: `/api/categories`  
**User Story**: US2 (Categorize Transactions)

---

## Endpoints

### 1. List All Categories

**Endpoint**: `GET /api/categories`  
**Purpose**: Retrieve all categories (predefined + user-created)

#### Response (200 OK)

```json
{
  "data": [
    {
      "id": "11111111-1111-1111-1111-111111111111",
      "name": "Food",
      "is_predefined": true,
      "created_at": "2026-01-01T00:00:00.000Z"
    },
    {
      "id": "custom-uuid",
      "name": "Healthcare",
      "is_predefined": false,
      "created_at": "2026-01-02T10:30:00.000Z"
    }
  ],
  "message": "Categories retrieved successfully",
  "statusCode": 200
}
```

#### Contract Test

```typescript
describe('GET /categories', () => {
  it('returns all categories including predefined', async () => {
    return request(app)
      .get('/api/categories')
      .expect(200)
      .expect(res => {
        expect(res.body.data).toBeInstanceOf(Array);
        expect(res.body.data.some(c => c.is_predefined)).toBe(true);
      });
  });
});
```

---

### 2. Create Custom Category

**Endpoint**: `POST /api/categories`  
**Purpose**: Create a user-defined category

#### Request Body

```json
{
  "name": "string"    // Required, 1-100 chars, unique (case-insensitive)
}
```

#### Response (201 Created)

```json
{
  "data": {
    "id": "new-uuid",
    "name": "Pets",
    "is_predefined": false,
    "created_at": "2026-01-03T10:30:00.000Z"
  },
  "message": "Category created successfully",
  "statusCode": 201
}
```

#### Validation Rules

| Field | Rules | Error Messages |
|-------|-------|----------------|
| `name` | Required, 1-100 chars, unique | "name should not be empty", "Category name already exists" |

#### Error Responses

**400 Bad Request** (Duplicate name):
```json
{
  "error": "Bad Request",
  "message": "Category with name 'Food' already exists",
  "statusCode": 400
}
```

#### Contract Test

```typescript
describe('POST /categories', () => {
  it('creates custom category', async () => {
    return request(app)
      .post('/api/categories')
      .send({ name: 'Pets' })
      .expect(201)
      .expect(res => {
        expect(res.body.data.name).toBe('Pets');
        expect(res.body.data.is_predefined).toBe(false);
      });
  });

  it('rejects duplicate category name (case-insensitive)', async () => {
    await request(app).post('/api/categories').send({ name: 'Food' });
    return request(app)
      .post('/api/categories')
      .send({ name: 'food' })  // Same name, different case
      .expect(400);
  });

  it('rejects empty name', async () => {
    return request(app)
      .post('/api/categories')
      .send({ name: '' })
      .expect(400);
  });
});
```

---

## Business Rules

1. **Predefined categories cannot be deleted** (enforced at application layer)
2. **Category names must be unique** (case-insensitive check before creation)
3. **Categories in use cannot be deleted** (foreign key constraint prevents this)

## Constitution Alignment

- ✅ **Principle II**: Directly supports US2 (Categorize Transactions)
- ✅ **Principle III**: Input validation prevents injection
