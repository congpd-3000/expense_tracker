# Quickstart Guide: Expense Tracker

**Purpose**: Get the development environment running quickly  
**Audience**: Developers setting up local environment  
**Time to Complete**: ~15 minutes

---

## Prerequisites

- **Node.js**: v20.x LTS ([Download](https://nodejs.org/))
- **npm**: v10.x (comes with Node.js)
- **Docker**: v24.x+ and Docker Compose ([Download](https://www.docker.com/products/docker-desktop/))
- **Git**: For cloning repository

**Verify installations**:
```bash
node --version    # Should show v20.x.x
npm --version     # Should show v10.x.x
docker --version  # Should show v24.x.x+
```

---

## Quick Start (5 Minutes)

### 1. Start PostgreSQL Database

```bash
cd docker
docker-compose up -d
```

This starts:
- PostgreSQL on `localhost:5432`
- pgAdmin on `localhost:5050` (optional DB management UI)

**Verify**:
```bash
docker ps  # Should show postgres and pgadmin containers running
```

### 2. Setup Backend

```bash
cd backend
npm install
cp .env.example .env
npm run migration:run    # Create database schema
npm run dev             # Start backend on localhost:3000
```

**Verify**: Visit `http://localhost:3000/api` - should see "Hello World" or API status.

### 3. Setup Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev  # Start frontend on localhost:5173
```

**Verify**: Visit `http://localhost:5173` - should see Expense Tracker UI.

✅ **Done!** Application is now running.

---

## Detailed Setup Instructions

### Step 1: Clone Repository

```bash
git clone <repository-url>
cd expense-tracker
```

### Step 2: Database Setup

#### Start Docker Services

```bash
cd docker
docker-compose up -d
```

**Docker Compose Services**:
- `postgres`: PostgreSQL 15 on port 5432
- `pgadmin`: pgAdmin 4 on port 5050 (web UI for database management)

#### Verify PostgreSQL

**Option A: Using psql** (if installed):
```bash
psql -h localhost -U dev -d expense_tracker
# Password: dev123
```

**Option B: Using pgAdmin**:
1. Visit `http://localhost:5050`
2. Login: `admin@expense.com` / `admin`
3. Add server: Host=`postgres`, Port=5432, User=`dev`, Password=`dev123`

#### Database Initialization

The database schema will be created automatically by TypeORM migrations (Step 3).

**Seed data** (8 predefined categories) is inserted via migration.

---

### Step 3: Backend Setup

#### Install Dependencies

```bash
cd backend
npm install
```

**Key dependencies installed**:
- NestJS framework
- TypeORM + pg (PostgreSQL driver)
- class-validator + class-transformer
- decimal.js

#### Configure Environment

```bash
cp .env.example .env
```

**Edit `.env` if needed** (defaults work for Docker setup):
```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=dev
DATABASE_PASSWORD=dev123
DATABASE_NAME=expense_tracker
PORT=3000
NODE_ENV=development
```

#### Run Database Migrations

```bash
npm run migration:run
```

**Expected output**:
```
Migration CreateInitialSchema1704268800000 has been executed successfully.
```

**Verify schema**:
```bash
npm run migration:show
```

Should show 1 migration as "executed".

#### Start Backend Server

```bash
npm run dev  # Development mode with hot-reload
```

**Or for production build**:
```bash
npm run build
npm run start:prod
```

**Verify**:
- Backend running on `http://localhost:3000`
- Visit `http://localhost:3000/api/categories` - should return 8 predefined categories

---

### Step 4: Frontend Setup

#### Install Dependencies

```bash
cd frontend
npm install
```

**Key dependencies installed**:
- React 18
- React Router
- Axios
- decimal.js
- date-fns
- Vite (build tool)

#### Configure Environment

```bash
cp .env.example .env
```

**Edit `.env` if backend URL is different**:
```env
VITE_API_BASE_URL=http://localhost:3000/api
```

#### Start Frontend Dev Server

```bash
npm run dev
```

**Verify**:
- Frontend running on `http://localhost:5173`
- Visit `http://localhost:5173` - should see Expense Tracker UI
- Try creating a transaction to verify backend connection

---

## Verify Full Stack Integration

### Test Transaction Creation

1. **Open frontend**: `http://localhost:5173`
2. **Navigate to**: "Create Transaction" page
3. **Fill form**:
   - Amount: `100.50`
   - Description: `Test transaction`
   - Date: Today's date
   - Type: `Expense`
   - Category: `Food`
4. **Click**: "Create Transaction"
5. **Verify**: Transaction appears in list with ID, amount `100.50`, and `Food` category

### Test Dashboard

1. **Navigate to**: "Dashboard" page
2. **Verify**: 
   - Total Expenses shows `100.50`
   - Net Balance shows `-100.50`
   - Transaction count shows `1`

### Test Export CSV

1. **Navigate to**: Transaction List
2. **Click**: "Export CSV" button
3. **Accept**: Data sensitivity warning
4. **Verify**: CSV file downloads with transaction data

✅ **If all tests pass, your environment is correctly configured!**

---

## Development Workflow

### Run Backend Tests

```bash
cd backend

# Unit tests
npm run test

# Contract tests (API endpoints)
npm run test:e2e

# Test coverage
npm run test:cov
```

### Run Frontend Tests

```bash
cd frontend

# Unit tests (Vitest)
npm run test

# UI tests (Vitest + React Testing Library)
npm run test:ui
```

### Database Management

**Create new migration**:
```bash
cd backend
npm run migration:generate -- -n MigrationName
```

**Run migrations**:
```bash
npm run migration:run
```

**Revert last migration**:
```bash
npm run migration:revert
```

**Reset database** (⚠️ Destructive):
```bash
docker-compose down -v  # Remove volumes
docker-compose up -d
cd backend
npm run migration:run
```

### Code Formatting

**Backend**:
```bash
cd backend
npm run lint     # Check linting
npm run format   # Auto-format with Prettier
```

**Frontend**:
```bash
cd frontend
npm run lint     # ESLint
npm run format   # Prettier
```

---

## Troubleshooting

### Backend won't start: "Connection refused"

**Problem**: Can't connect to PostgreSQL.

**Solution**:
1. Verify Docker containers running: `docker ps`
2. Check PostgreSQL logs: `docker-compose logs postgres`
3. Ensure port 5432 not used by another process: `lsof -i :5432` (Mac/Linux) or `netstat -ano | findstr :5432` (Windows)

### Frontend API calls fail: "CORS error"

**Problem**: Backend not allowing frontend origin.

**Solution**:
1. Verify backend running on port 3000
2. Check backend console for CORS configuration
3. Ensure `VITE_API_BASE_URL` in frontend `.env` matches backend URL

### Migrations fail: "Relation already exists"

**Problem**: Database schema already exists.

**Solution**:
```bash
npm run migration:revert  # Revert all migrations
npm run migration:run     # Re-run migrations
```

Or reset database (see "Reset database" above).

### Decimal precision issues in tests

**Problem**: Expected `100.50`, got `100.5`.

**Solution**: Always format decimals with `toFixed(2)` or use Decimal.js in assertions:
```typescript
expect(amount).toBe('100.50');  // String comparison
// OR
expect(new Decimal(amount).toFixed(2)).toBe('100.50');
```

---

## Next Steps

1. **Read Specification**: [spec.md](./spec.md) for user stories and requirements
2. **Read Implementation Plan**: [plan.md](./plan.md) for architecture and technical decisions
3. **Read API Contracts**: [contracts/](./contracts/) for detailed endpoint specifications
4. **Read Constitution**: [.specify/memory/constitution.md](../.specify/memory/constitution.md) for project principles

Ready to start implementing? See [plan.md](./plan.md) → Phase 2 for task breakdown (generated by `/speckit.tasks` command).

---

## Useful Commands Reference

```bash
# Docker
docker-compose up -d          # Start services
docker-compose down           # Stop services
docker-compose logs -f        # View logs
docker-compose down -v        # Remove volumes (reset DB)

# Backend
npm run dev                   # Start dev server
npm run test                  # Run tests
npm run migration:run         # Run migrations
npm run migration:generate    # Generate migration
npm run lint                  # Check linting

# Frontend
npm run dev                   # Start dev server (Vite)
npm run build                 # Production build
npm run preview               # Preview production build
npm run test                  # Run tests
npm run lint                  # Check linting
```

---

## Environment Variables Summary

### Backend `.env`

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=dev
DATABASE_PASSWORD=dev123
DATABASE_NAME=expense_tracker
PORT=3000
NODE_ENV=development
```

### Frontend `.env`

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

---

## Port Reference

| Service | Port | URL |
|---------|------|-----|
| PostgreSQL | 5432 | `postgresql://dev:dev123@localhost:5432/expense_tracker` |
| pgAdmin | 5050 | `http://localhost:5050` |
| Backend API | 3000 | `http://localhost:3000/api` |
| Frontend Dev | 5173 | `http://localhost:5173` |

---

**Questions?** Check:
- [plan.md](./plan.md) for architecture decisions
- [data-model.md](./data-model.md) for database schema
- [contracts/](./contracts/) for API specifications
- [research.md](./research.md) for technology rationale
