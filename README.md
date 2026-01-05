# Expense Tracker Application

Personal expense tracking web application with React frontend, NestJS backend, and PostgreSQL database.

## Quick Start

For detailed setup instructions, see [specs/001-expense-tracker/quickstart.md](specs/001-expense-tracker/quickstart.md)

### Prerequisites

- Node.js 20.x LTS (or compatible version)
- Docker 24.x and Docker Compose
- npm 10.x

### 1. Start Database

```bash
cd docker
docker-compose up -d
```

### 2. Start Backend

```bash
cd backend
npm install
npm run migration:run
npm run start:dev
```

Backend will run on http://localhost:3000

### 3. Start Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend will run on http://localhost:5173

## Project Structure

```
expense-tracker/
├── backend/              # NestJS backend API
│   ├── src/
│   │   ├── database/     # TypeORM configuration & migrations
│   │   ├── transactions/ # Transaction module
│   │   ├── categories/   # Category module
│   │   └── dashboard/    # Dashboard module
│   └── test/             # API tests
├── frontend/             # React + Vite frontend
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── services/     # API services
│   │   ├── hooks/        # Custom React hooks
│   │   ├── types/        # TypeScript types
│   │   └── utils/        # Utility functions
│   └── __tests__/        # Frontend tests
├── docker/               # Docker configuration
│   └── docker-compose.yml
└── specs/                # Feature specifications
    └── 001-expense-tracker/
        ├── spec.md       # Feature specification
        ├── plan.md       # Implementation plan
        ├── tasks.md      # Task breakdown
        └── ...
```

## Tech Stack

- **Frontend**: React 18, TypeScript 5, Vite, React Router, Axios, date-fns, Decimal.js
- **Backend**: NestJS 10, TypeScript 5, TypeORM 0.3, class-validator
- **Database**: PostgreSQL 15
- **Testing**: Vitest (frontend), Jest + Supertest (backend)

## Development

### Database Migrations

```bash
cd backend

# Create a new migration
npm run migration:create -- src/database/migrations/MigrationName

# Generate migration from entity changes
npm run migration:generate -- src/database/migrations/MigrationName

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

### Testing

```bash
# Backend tests
cd backend
npm test
npm run test:e2e
npm run test:cov

# Frontend tests
cd frontend
npm test
```

## Features

✅ **MVP (P1 - User Stories 1-3)** - COMPLETE:
- Create and manage transactions (income/expense)
- Categorize transactions (predefined + custom categories)
- View dashboard with time filters (day/week/month)
- Material-UI design system for beautiful, intuitive UI

✅ **Enhancement (P2 - User Story 4)** - COMPLETE:
- Filter transactions by category, type, date range
- Search transactions by description
- Sort by date/amount (ascending/descending)
- Pagination support

✅ **Nice-to-Have (P3 - User Story 5)** - COMPLETE:
- Export transactions to CSV with data sensitivity warning
- Export respects current filters
- Timestamped filenames

✅ **Polish (Phase 8)** - COMPLETE:
- Material-UI styling across all pages
- Global error handling and logging
- Database performance indexes
- Docker optimization (.dockerignore files)

## Architecture

### System Components

```
┌─────────────┐      HTTP/REST      ┌─────────────┐      SQL      ┌─────────────┐
│   React     │ ◄──────────────────► │   NestJS    │ ◄────────────► │ PostgreSQL  │
│  Frontend   │   JSON (port 5173)   │   Backend   │  TypeORM      │  Database   │
│  (Vite)     │                      │ (port 3000) │               │ (port 5433) │
└─────────────┘                      └─────────────┘               └─────────────┘
      │                                     │                              │
      │ Components:                         │ Modules:                     │ Tables:
      │ - Dashboard                         │ - TransactionsModule         │ - transactions
      │ - TransactionList                   │ - CategoriesModule          │ - categories
      │ - TransactionForm                   │ - DashboardModule           │ - migrations
      │ - CategoryManagement                │ - DatabaseModule            │
      │ - FilterPanel                       │                              │
```

### Technology Stack

- **Frontend**: React 18, TypeScript 5, Vite 4, React Router 6, Material-UI 5
  - State Management: React Hooks (useState, useEffect, useCallback)
  - API Client: Axios
  - Date Handling: date-fns 4
  - Number Precision: Decimal.js
  - UI Components: MUI (Material-UI)

- **Backend**: NestJS 10, TypeScript 5
  - ORM: TypeORM 0.3
  - Validation: class-validator, class-transformer
  - Number Precision: Decimal.js
  - Exception Handling: Global exception filter
  - Logging: Custom middleware (request/response logging, no sensitive data)

- **Database**: PostgreSQL 15
  - Amount Storage: DECIMAL(12,2) for precision
  - Indexes: date, type, category_id for query performance
  - Migrations: TypeORM migrations for schema versioning

### API Endpoints

**Transactions**
- `POST /transactions` - Create transaction
- `GET /transactions` - List transactions (with filters: categoryId, type, dateFrom, dateTo, description, sortBy, limit, offset)
- `GET /transactions/export` - Export to CSV (respects filters)
- `GET /transactions/:id` - Get single transaction
- `PATCH /transactions/:id/category` - Update transaction category

**Categories**
- `GET /categories` - List all categories
- `POST /categories` - Create custom category

**Dashboard**
- `GET /dashboard/summary?period=day|week|month` - Get financial summary

### Design Patterns

- **Web Application Pattern**: Separate backend API and frontend SPA
- **Financial Precision**: PostgreSQL DECIMAL(12,2) + Decimal.js for calculations
- **Test-First Development**: Contract tests before implementation
- **Constitution Principles**: Data integrity, user-story driven, privacy, auditability
- **Repository Pattern**: TypeORM repositories for data access
- **Service Layer**: Business logic in service classes
- **DTO Validation**: class-validator decorators for request validation

## Deployment

### Production Build

**Backend:**
```bash
cd backend
npm install --production
npm run build
npm run migration:run
npm run start:prod
```

**Frontend:**
```bash
cd frontend
npm install
npm run build
# Serve dist/ with nginx, Apache, or static hosting
```

### Docker Deployment (Optional)

Create `backend/Dockerfile`:
```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY dist ./dist
CMD ["node", "dist/main.js"]
```

Create `frontend/Dockerfile`:
```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Environment Variables

**Backend (.env):**
```
DB_HOST=localhost
DB_PORT=5433
DB_USERNAME=expense_user
DB_PASSWORD=expense_password
DB_DATABASE=expense_tracker
PORT=3000
```

**Frontend (.env):**
```
VITE_API_URL=http://localhost:3000
```

## License

UNLICENSED - Private Project
