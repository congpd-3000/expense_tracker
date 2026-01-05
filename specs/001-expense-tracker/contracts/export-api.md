# Export API Contract

**Base Path**: `/api/transactions/export`  
**User Story**: US5 (Export Transactions to CSV)

---

## Endpoints

### Export Transactions to CSV

**Endpoint**: `GET /api/transactions/export`  
**Purpose**: Export transactions to CSV file for download

#### Query Parameters

Uses same filter parameters as `GET /api/transactions`:

| Parameter | Type | Description |
|-----------|------|-------------|
| `category_id` | UUID | Filter by category |
| `type` | enum | Filter by type (`income` or `expense`) |
| `date_from` | date | Start date (ISO 8601) |
| `date_to` | date | End date (ISO 8601) |
| `search` | string | Search in description |

**Note**: If filters are provided, only filtered transactions are exported (FR-018).

#### Response Headers

```http
HTTP/1.1 200 OK
Content-Type: text/csv; charset=utf-8
Content-Disposition: attachment; filename="transactions_2026-01-03T10-30-00.csv"
```

#### Response Body (CSV Format)

```csv
Date,Description,Amount,Type,Category
2026-01-03,Lunch at restaurant,50000.00,Expense,Food
2026-01-02,Grocery shopping,120000.00,Expense,Food
2026-01-01,Monthly salary,3000000.00,Income,Salary
```

#### CSV Format Specifications

- **Header row**: `Date,Description,Amount,Type,Category`
- **Date format**: ISO 8601 (`YYYY-MM-DD`)
- **Amount format**: Decimal with 2 places (e.g., `50000.00`)
- **Type**: Capitalized (`Income` or `Expense`)
- **Category**: Category name string
- **Encoding**: UTF-8
- **Line endings**: `\n` (Unix-style)
- **Escaping**: Description and Category fields are quoted if they contain commas

#### Empty Export

When no transactions match filters:

```csv
Date,Description,Amount,Type,Category
```

(Header only, no data rows)

---

## Frontend Integration

### Data Sensitivity Warning (FR-019)

**Before download**, frontend MUST display warning:

```javascript
export async function exportToCSV(filters?: FilterParams) {
  const confirmed = confirm(
    '⚠️ Data Sensitivity Warning\n\n' +
    'This CSV file contains your financial transaction data. ' +
    'Store it securely and avoid sharing publicly.\n\n' +
    'Proceed with download?'
  );
  
  if (!confirmed) return;
  
  const response = await api.get('/transactions/export', {
    params: filters,
    responseType: 'blob'
  });
  
  const url = window.URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = `transactions_${new Date().toISOString().replace(/:/g, '-')}.csv`;
  link.click();
  window.URL.revokeObjectURL(url);
}
```

---

## Contract Test Scenarios

```typescript
describe('GET /transactions/export', () => {
  beforeEach(async () => {
    await createTransaction({
      amount: '100.50',
      description: 'Coffee',
      date: '2026-01-03',
      type: 'expense',
      category: foodCategory
    });
    await createTransaction({
      amount: '50.25',
      description: 'Bus fare',
      date: '2026-01-02',
      type: 'expense',
      category: transportCategory
    });
  });

  it('exports all transactions as CSV', async () => {
    return request(app)
      .get('/api/transactions/export')
      .expect(200)
      .expect('Content-Type', /text\/csv/)
      .expect('Content-Disposition', /attachment; filename=/)
      .expect(res => {
        const csv = res.text;
        expect(csv).toContain('Date,Description,Amount,Type,Category');
        expect(csv).toContain('Coffee');
        expect(csv).toContain('100.50');
      });
  });

  it('exports only filtered transactions', async () => {
    return request(app)
      .get('/api/transactions/export?type=expense&category_id=' + foodCategory.id)
      .expect(200)
      .expect(res => {
        const csv = res.text;
        const lines = csv.split('\n');
        expect(lines.length).toBe(2); // Header + 1 data row
        expect(csv).toContain('Coffee');
        expect(csv).not.toContain('Bus fare');
      });
  });

  it('exports header only when no transactions', async () => {
    await clearAllTransactions();
    
    return request(app)
      .get('/api/transactions/export')
      .expect(200)
      .expect(res => {
        const csv = res.text;
        expect(csv).toBe('Date,Description,Amount,Type,Category\n');
      });
  });

  it('handles descriptions with commas', async () => {
    await createTransaction({
      description: 'Lunch at restaurant, downtown',
      // ... other fields
    });
    
    return request(app)
      .get('/api/transactions/export')
      .expect(200)
      .expect(res => {
        const csv = res.text;
        // Description should be quoted
        expect(csv).toContain('"Lunch at restaurant, downtown"');
      });
  });

  it('formats amounts with 2 decimal places', async () => {
    await createTransaction({ amount: '100', /* ... */ });
    
    return request(app)
      .get('/api/transactions/export')
      .expect(200)
      .expect(res => {
        expect(res.text).toContain('100.00'); // Not '100'
      });
  });
});
```

---

## Implementation Notes

### CSV Generation (Backend)

```typescript
@Get('export')
async exportCsv(@Query() filters: FilterTransactionDto, @Res() res: Response) {
  const transactions = await this.transactionsService.findAll(filters);
  
  const csvRows = [
    'Date,Description,Amount,Type,Category', // Header
    ...transactions.map(t => {
      const description = this.escapeCsvField(t.description);
      const category = this.escapeCsvField(t.category.name);
      const type = t.type.charAt(0).toUpperCase() + t.type.slice(1); // Capitalize
      
      return `${t.date},${description},${t.amount},${type},${category}`;
    })
  ];
  
  const csv = csvRows.join('\n');
  const filename = `transactions_${new Date().toISOString().replace(/:/g, '-')}.csv`;
  
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(csv);
}

private escapeCsvField(field: string): string {
  if (field.includes(',') || field.includes('"') || field.includes('\n')) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
}
```

---

## Performance Requirements

- **Export time**: <5 seconds for 10,000 transactions (spec SC-006)
- **Memory**: Build CSV in memory for MVP (<10k transactions = ~1-2MB)
- **Future optimization**: Stream CSV for larger datasets (Phase 2)

---

## Constitution Alignment

- ✅ **Principle II (User-Story Driven)**: Implements US5 completely
- ✅ **Principle III (Privacy & Security)**: Data sensitivity warning required (FR-019)
- ✅ **Principle V (Auditability)**: Provides audit trail/backup capability

**Security Note**: CSV contains sensitive financial data. Warning message complies with FR-019 and Constitution Principle III.
