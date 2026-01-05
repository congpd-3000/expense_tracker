---
description: "Task list for Expense Tracker implementation"
---

# Tasks: Expense Tracker Application

**Input**: Design documents from `/specs/001-expense-tracker/`  
**Prerequisites**: plan.md, spec.md, data-model.md, contracts/, research.md, quickstart.md

**Feature**: Personal expense tracking web application with React frontend, NestJS backend, PostgreSQL database.

## Format: `- [ ] [TaskID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3, US4, US5)
- Include exact file paths in descriptions

## Path Conventions

Web application structure:
- **Backend**: `backend/src/`, `backend/test/`
- **Frontend**: `frontend/src/`, `frontend/__tests__/`
- **Database**: `docker/`, TypeORM migrations

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and database setup

- [X] T001 Create docker-compose.yml with PostgreSQL 15 and pgAdmin services in docker/ directory
- [X] T002 [P] Create backend/ project structure with NestJS CLI, initialize package.json with TypeScript 5.x
- [X] T003 [P] Create frontend/ project structure with Vite + React 18, initialize package.json with TypeScript 5.x
- [X] T004 Configure TypeORM in backend/src/database/database.module.ts with PostgreSQL connection
- [X] T005 [P] Install backend dependencies: @nestjs/typeorm, pg, class-validator, class-transformer, decimal.js
- [X] T006 [P] Install frontend dependencies: react-router-dom, axios, date-fns, decimal.js
- [X] T007 Create .env.example files for backend (database config) and frontend (API URL)
- [X] T008 [P] Configure Jest for backend testing in backend/package.json
- [X] T009 [P] Configure Vitest for frontend testing in frontend/vite.config.ts
- [X] T010 Create README.md with quickstart instructions linking to specs/001-expense-tracker/quickstart.md

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core database schema and API infrastructure - MUST complete before user stories

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T011 Create TypeORM migration for categories table in backend/src/database/migrations/
- [X] T012 Create TypeORM migration for transactions table with DECIMAL(12,2) amount, foreign key to categories
- [X] T013 Seed 8 predefined categories (Food, Transport, Salary, Entertainment, Healthcare, Shopping, Bills, Other) in migration
- [X] T014 Create Category entity in backend/src/categories/entities/category.entity.ts with UUID, name, is_predefined
- [X] T015 Create Transaction entity in backend/src/transactions/entities/transaction.entity.ts with DECIMAL amount as string
- [X] T016 [P] Create TransactionType enum (income/expense) in backend/src/transactions/entities/transaction.entity.ts
- [X] T017 [P] Setup global ValidationPipe in backend/src/main.ts for DTO validation
- [X] T018 [P] Configure CORS for localhost:5173 in backend/src/main.ts
- [X] T019 Create Axios instance with base URL in frontend/src/services/api.ts
- [X] T020 [P] Create TypeScript types for Transaction in frontend/src/types/Transaction.ts
- [X] T021 [P] Create TypeScript types for Category in frontend/src/types/Category.ts
- [X] T022 [P] Create TypeScript types for Dashboard in frontend/src/types/Dashboard.ts
- [X] T023 [P] Create decimal utility functions in frontend/src/utils/decimal.ts using Decimal.js
- [X] T024 [P] Create date helper functions (startOfWeek, startOfMonth) in frontend/src/utils/dateHelpers.ts
- [ ] T025 Run migrations to create database schema: npm run migration:run

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Create and Manage Transactions (Priority: P1) 🎯 MVP

**Goal**: Users can create transactions with amount, description, date, type and view them in a list

**Independent Test**: Create transaction → Verify it appears in list with correct data

### Backend - User Story 1

- [X] T026 [P] [US1] Create CreateTransactionDto in backend/src/transactions/dto/create-transaction.dto.ts with validation decorators
- [X] T027 [P] [US1] Create TransactionsService in backend/src/transactions/transactions.service.ts with create() method
- [X] T028 [P] [US1] Create TransactionsController in backend/src/transactions/transactions.controller.ts with POST /transactions endpoint
- [X] T029 [US1] Write contract test for POST /transactions endpoint in backend/test/contract/transactions.e2e-spec.ts
- [X] T030 [US1] Implement findAll() method in TransactionsService for GET /transactions
- [X] T031 [US1] Add GET /transactions endpoint to TransactionsController
- [X] T032 [US1] Write contract test for GET /transactions endpoint
- [X] T033 [US1] Implement findOne() method in TransactionsService for GET /transactions/:id
- [X] T034 [US1] Add GET /transactions/:id endpoint to TransactionsController
- [X] T035 [US1] Write contract test for GET /transactions/:id endpoint
- [X] T036 [US1] Create TransactionsModule in backend/src/transactions/transactions.module.ts importing TypeORM entities
- [X] T037 [US1] Write unit test for amount validation (negative, zero, max 2 decimals) in backend/src/transactions/transactions.service.spec.ts

### Frontend - User Story 1

- [X] T038 [P] [US1] Create transactionService.ts in frontend/src/services/ with createTransaction() API call
- [X] T039 [P] [US1] Create TransactionForm.tsx page in frontend/src/pages/ with amount, description, date, type inputs
- [X] T040 [P] [US1] Create CategorySelect.tsx component in frontend/src/components/ for category dropdown
- [X] T041 [US1] Implement form validation in TransactionForm.tsx (amount > 0, description required, valid date)
- [X] T042 [US1] Add getTransactions() method to transactionService.ts for fetching list
- [X] T043 [US1] Create useTransactions custom hook in frontend/src/hooks/useTransactions.ts
- [X] T044 [US1] Create TransactionList.tsx page in frontend/src/pages/ displaying all transactions
- [X] T045 [US1] Create TransactionItem.tsx component in frontend/src/components/ for individual transaction display
- [X] T046 [US1] Add getTransaction(id) method to transactionService.ts for single transaction fetch
- [X] T047 [US1] Implement transaction detail view in TransactionList.tsx when clicking item
- [X] T048 [US1] Write unit test for decimal formatting in frontend/src/__tests__/utils/decimal.test.ts

**Checkpoint**: User Story 1 complete - Users can create and view transactions ✅

---

## Phase 4: User Story 2 - Categorize Transactions (Priority: P1) 🎯 MVP

**Goal**: Users can assign predefined or custom categories to transactions

**Independent Test**: Create category → Assign to transaction → Verify persistence

### Backend - User Story 2

- [X] T049 [P] [US2] Create CategoriesService in backend/src/categories/categories.service.ts with findAll() method
- [X] T050 [P] [US2] Create CategoriesController in backend/src/categories/categories.controller.ts with GET /categories endpoint
- [X] T051 [US2] Write contract test for GET /categories endpoint in backend/test/contract/categories.e2e-spec.ts
- [X] T052 [US2] Create CreateCategoryDto in backend/src/categories/dto/create-category.dto.ts with name validation
- [X] T053 [US2] Implement create() method in CategoriesService with duplicate name check (case-insensitive)
- [X] T054 [US2] Add POST /categories endpoint to CategoriesController
- [X] T055 [US2] Write contract test for POST /categories endpoint (success + duplicate name error)
- [X] T056 [US2] Create UpdateTransactionCategoryDto in backend/src/transactions/dto/update-transaction-category.dto.ts
- [X] T057 [US2] Implement updateCategory() method in TransactionsService
- [X] T058 [US2] Add PATCH /transactions/:id/category endpoint to TransactionsController
- [X] T059 [US2] Write contract test for PATCH /transactions/:id/category endpoint
- [X] T060 [US2] Create CategoriesModule in backend/src/categories/categories.module.ts

### Frontend - User Story 2

- [X] T061 [P] [US2] Create categoryService.ts in frontend/src/services/ with getCategories() and createCategory() methods
- [X] T062 [P] [US2] Create useCategories custom hook in frontend/src/hooks/useCategories.ts
- [X] T063 [US2] Update CategorySelect.tsx to fetch and display all categories (predefined + custom)
- [X] T064 [US2] Integrate CategorySelect into TransactionForm.tsx
- [X] T065 [US2] Create CategoryManagement.tsx page in frontend/src/pages/ for viewing/creating categories
- [X] T066 [US2] Add category creation form to CategoryManagement.tsx with duplicate name validation
- [X] T067 [US2] Add updateCategory() method to transactionService.ts for PATCH request
- [X] T068 [US2] Add category edit functionality in TransactionList.tsx (inline or modal)
- [X] T069 [US2] Display category name with each transaction in TransactionItem.tsx

**Checkpoint**: User Story 2 complete - Transactions are categorized ✅

---

## Phase 5: User Story 3 - View Dashboard with Time Filters (Priority: P1) 🎯 MVP

**Goal**: Dashboard shows total income, expenses, net balance for day/week/month periods

**Independent Test**: Create transactions across dates → Switch periods → Verify calculations

### Backend - User Story 3

- [X] T070 [P] [US3] Create DashboardSummaryDto in backend/src/dashboard/dto/dashboard-summary.dto.ts
- [X] T071 [P] [US3] Create DashboardService in backend/src/dashboard/dashboard.service.ts with getSummary(period) method
- [X] T072 [US3] Implement date range calculation for day/week/month in DashboardService using date-fns
- [X] T073 [US3] Implement SQL aggregation query (SUM) for income/expenses in DashboardService using TypeORM QueryBuilder
- [X] T074 [US3] Calculate net balance (income - expenses) using Decimal.js in DashboardService
- [X] T075 [US3] Create DashboardController in backend/src/dashboard/dashboard.controller.ts with GET /dashboard/summary endpoint
- [ ] T076 [US3] Write contract test for GET /dashboard/summary?period=day in backend/test/contract/dashboard.e2e-spec.ts
- [ ] T077 [US3] Write contract test for GET /dashboard/summary?period=week (verify Monday start)
- [ ] T078 [US3] Write contract test for GET /dashboard/summary?period=month
- [ ] T079 [US3] Write unit test for decimal precision in dashboard calculations in backend/src/dashboard/dashboard.service.spec.ts
- [X] T080 [US3] Create DashboardModule in backend/src/dashboard/dashboard.module.ts

### Frontend - User Story 3

- [X] T081 [P] [US3] Create dashboardService.ts in frontend/src/services/ with getSummary(period) method
- [X] T082 [P] [US3] Create useDashboard custom hook in frontend/src/hooks/useDashboard.ts
- [X] T083 [P] [US3] Create DashboardSummary.tsx component in frontend/src/components/ for displaying totals
- [X] T084 [US3] Create Dashboard.tsx page in frontend/src/pages/ with period selector (day/week/month)
- [X] T085 [US3] Implement period switching logic in Dashboard.tsx to refetch data
- [X] T086 [US3] Display total income, total expenses, net balance with 2 decimal places in DashboardSummary.tsx
- [X] T087 [US3] Add transaction count, income count, expense count to dashboard display
- [X] T088 [US3] Handle zero transactions case with "No transactions for this period" message
- [ ] T089 [US3] Write unit test for date range helper functions in frontend/src/__tests__/utils/dateHelpers.test.ts

**Checkpoint**: User Story 3 complete - Dashboard provides financial overview ✅

**🎉 MVP COMPLETE**: All P1 stories done - Application delivers core value

---

## Phase 6: User Story 4 - Filter and Search Transactions (Priority: P2)

**Goal**: Users can filter transactions by category, type, date range, and search by description

**Independent Test**: Apply filters → Verify only matching transactions appear

### Backend - User Story 4

- [X] T090 [P] [US4] Create FilterTransactionDto in backend/src/transactions/dto/filter-transaction.dto.ts with optional filters
- [X] T091 [US4] Update findAll() in TransactionsService to accept FilterTransactionDto
- [X] T092 [US4] Implement category filter using TypeORM WHERE clause in TransactionsService
- [X] T093 [US4] Implement type filter (income/expense) in TransactionsService
- [X] T094 [US4] Implement date range filter (date_from, date_to) in TransactionsService
- [X] T095 [US4] Implement description search (case-insensitive LIKE) in TransactionsService
- [X] T096 [US4] Implement AND logic for combining multiple filters in TransactionsService
- [X] T097 [US4] Add sorting support (date_asc, date_desc, amount_asc, amount_desc) to TransactionsService
- [X] T098 [US4] Add pagination support (limit, offset) to findAll() in TransactionsService
- [ ] T099 [US4] Write contract test for category filter in backend/test/contract/transactions.e2e-spec.ts
- [ ] T100 [US4] Write contract test for type filter
- [ ] T101 [US4] Write contract test for date range filter
- [ ] T102 [US4] Write contract test for description search (case-insensitive)
- [ ] T103 [US4] Write contract test for combined filters (AND logic)

### Frontend - User Story 4

- [X] T104 [P] [US4] Create FilterPanel.tsx component in frontend/src/components/ with filter inputs
- [ ] T105 [P] [US4] Create DateRangePicker.tsx component in frontend/src/components/ for date range selection
- [X] T106 [US4] Update useTransactions hook to accept filter parameters
- [X] T107 [US4] Integrate FilterPanel into TransactionList.tsx
- [X] T108 [US4] Implement category filter dropdown in FilterPanel using CategorySelect
- [X] T109 [US4] Implement type filter radio buttons (All/Income/Expense) in FilterPanel
- [X] T110 [US4] Integrate DateRangePicker into FilterPanel for date range filtering
- [X] T111 [US4] Add search input for description keyword in FilterPanel
- [X] T112 [US4] Implement "Clear Filters" button in FilterPanel to reset all filters
- [X] T113 [US4] Update TransactionList to show filter status (e.g., "Showing 5 of 100 transactions")
- [ ] T114 [US4] Add URL query params to persist filter state on page refresh

**Checkpoint**: User Story 4 complete - Users can find transactions efficiently ✅

---

## Phase 7: User Story 5 - Export Transactions to CSV (Priority: P3)

**Goal**: Users can download transaction data as CSV file with data sensitivity warning

**Independent Test**: Click export → Confirm warning → Verify CSV contains correct data

### Backend - User Story 5

- [X] T115 [P] [US5] Implement CSV generation logic in TransactionsService.exportToCsv()
- [X] T116 [US5] Add CSV field escaping (quotes for commas, newlines) in exportToCsv()
- [X] T117 [US5] Create GET /transactions/export endpoint in TransactionsController
- [X] T118 [US5] Set response headers (Content-Type: text/csv, Content-Disposition) in export endpoint
- [X] T119 [US5] Apply filter parameters to CSV export (only export filtered transactions)
- [ ] T120 [US5] Write contract test for CSV export in backend/test/contract/transactions.e2e-spec.ts
- [ ] T121 [US5] Write contract test for CSV with filters applied
- [ ] T122 [US5] Write contract test for CSV field escaping (description with commas)

### Frontend - User Story 5

- [X] T123 [P] [US5] Create exportService.ts in frontend/src/services/ with exportToCSV() method
- [X] T124 [P] [US5] Create CSV export helper in frontend/src/utils/csvExport.ts for download handling
- [X] T125 [US5] Add "Export to CSV" button to TransactionList.tsx
- [X] T126 [US5] Implement data sensitivity warning dialog before export (FR-019 compliance)
- [X] T127 [US5] Trigger CSV download with timestamped filename on confirmation
- [X] T128 [US5] Pass current filter params to export endpoint to export filtered data
- [X] T129 [US5] Show loading state during CSV generation
- [X] T130 [US5] Handle empty transaction list (export header only)

**Checkpoint**: User Story 5 complete - Users can backup/export data ✅

---

## Phase 8: Integration & Polish

**Purpose**: Cross-cutting concerns, performance optimization, final polish

- [X] T131 [P] Setup React Router in frontend/src/App.tsx with routes for Dashboard, TransactionList, TransactionForm, CategoryManagement
- [X] T132 [P] Create navigation menu/header component in frontend/src/components/Navigation.tsx
- [X] T133 [P] Add global error boundary in frontend/src/App.tsx
- [X] T134 [P] Implement error toast notifications in frontend for API errors
- [X] T135 [P] Add loading spinners to all async operations in frontend
- [X] T136 [P] Create global exception filter in backend/src/common/filters/http-exception.filter.ts
- [X] T137 [P] Add request logging middleware in backend/src/common/middleware/ (log ID, endpoint, NOT amounts)
- [ ] T138 Write integration test for full transaction creation flow in backend/test/integration/transaction-flow.spec.ts
- [ ] T139 Write integration test for dashboard calculation accuracy with multiple transactions
- [X] T140 Add database indexes for performance (transactions.date, transactions.type, transactions.category_id)
- [ ] T141 [P] Implement localStorage caching for offline read in frontend/src/services/api.ts
- [X] T142 [P] Add basic CSS styling or integrate Tailwind CSS for UI polish
- [X] T143 [P] Create .dockerignore files for backend and frontend
- [ ] T144 [P] Add ESLint configuration for both backend and frontend
- [ ] T145 [P] Add Prettier configuration for code formatting
- [ ] T146 Test application end-to-end: Create transaction → Categorize → View dashboard → Filter → Export CSV
- [X] T147 Update README.md with deployment instructions and architecture diagrams
- [ ] T148 Create GitHub Actions workflow in .github/workflows/ci.yml for automated testing (optional)

---

## Dependencies & Parallel Execution

### Dependency Graph (User Story Completion Order)

```
Phase 1 (Setup) → Phase 2 (Foundation)
                       ↓
        ┌──────────────┼──────────────┐
        ↓              ↓              ↓
    Phase 3        Phase 4        Phase 5
     (US1)          (US2)          (US3)
        └──────────────┼──────────────┘
                       ↓
                  Phase 6 (US4)
                       ↓
                  Phase 7 (US5)
                       ↓
                  Phase 8 (Polish)
```

**Key Dependencies**:
- Phase 2 BLOCKS all user stories (foundational)
- US1, US2, US3 can be developed in parallel after Phase 2
- US2 depends on US1 (needs transaction PATCH endpoint)
- US4 extends US1 (filtering on existing list endpoint)
- US5 depends on US4 (export uses filter params)

### Parallel Execution Examples

**After Phase 2 completes, run in parallel**:

**Team A (Backend Engineer)**:
- T026-T037 (US1 Backend) + T049-T060 (US2 Backend) + T070-T080 (US3 Backend)

**Team B (Frontend Engineer)**:
- T038-T048 (US1 Frontend) + T061-T069 (US2 Frontend) + T081-T089 (US3 Frontend)

**Independent tasks marked [P]** can run simultaneously within same phase.

---

## Implementation Strategy

### MVP First (Phases 1-5 only)

**MVP Scope**: P1 stories only (US1 + US2 + US3)
- **Tasks**: T001 - T089 (89 tasks)
- **Estimated Time**: 2-3 weeks for single developer
- **Deliverable**: Functional expense tracker with create, categorize, dashboard

### Incremental Delivery

1. **Week 1**: Phase 1-2 (Setup + Foundation)
2. **Week 2**: Phase 3-5 (MVP: US1 + US2 + US3)
3. **Week 3**: Phase 6-7 (Enhancement: US4 + US5)
4. **Week 4**: Phase 8 (Polish + Integration)

### Constitution Compliance Checks

Before marking phase complete:

- ✅ **Phase 2**: All entity fields include timestamps (Principle V)
- ✅ **Phase 3**: Amount validation tests pass (Principle I)
- ✅ **Phase 4**: Contract tests exist for all endpoints (Principle IV)
- ✅ **Phase 5**: Dashboard calculations preserve decimal precision (Principle I)
- ✅ **Phase 7**: CSV export includes data warning (Principle III)
- ✅ **Phase 8**: No amount logging in middleware (Principle III)

---

## Task Summary

**Total Tasks**: 148

**By Phase**:
- Phase 1 (Setup): 10 tasks
- Phase 2 (Foundation): 15 tasks
- Phase 3 (US1): 23 tasks
- Phase 4 (US2): 21 tasks
- Phase 5 (US3): 20 tasks
- Phase 6 (US4): 25 tasks
- Phase 7 (US5): 16 tasks
- Phase 8 (Polish): 18 tasks

**By Priority**:
- **MVP (P1)**: 89 tasks (Phases 1-5) 🎯
- **Enhancement (P2)**: 25 tasks (Phase 6)
- **Nice-to-Have (P3)**: 16 tasks (Phase 7)
- **Polish**: 18 tasks (Phase 8)

**Parallelizable Tasks**: 52 tasks marked [P]

**By User Story**:
- **US1** (Create/Manage Transactions): 23 tasks
- **US2** (Categorize): 21 tasks
- **US3** (Dashboard): 20 tasks
- **US4** (Filter/Search): 25 tasks
- **US5** (Export CSV): 16 tasks
- **Infrastructure**: 43 tasks (Phases 1, 2, 8)

**Suggested MVP**: Complete Phases 1-5 (T001-T089) = 89 tasks = 60% of total work = 100% core value

---

## Next Steps

1. **Start with Phase 1**: Setup Docker, initialize projects (T001-T010)
2. **Complete Phase 2**: Run migrations, create entities (T011-T025)
3. **Implement MVP**: Work through US1→US2→US3 (T026-T089)
4. **Validate MVP**: Run all contract tests, test dashboard calculations
5. **Add Enhancements**: Implement US4 and US5 if time permits
6. **Polish**: Phase 8 for production readiness

**Ready to begin?** Start with T001! 🚀
