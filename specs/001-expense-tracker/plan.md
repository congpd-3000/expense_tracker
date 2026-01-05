# Implementation Plan: Expense Tracker Application

**Branch**: `001-expense-tracker` | **Date**: 2026-01-03 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-expense-tracker/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Build a personal expense tracking web application enabling users to record income/expense transactions, categorize them, and view financial summaries through an interactive dashboard. Technical approach: React frontend for UI, NestJS backend with REST APIs, PostgreSQL database for persistent storage. Architecture emphasizes decimal precision for financial calculations, single-user simplicity, and offline-capable frontend with API-based data sync.

## Technical Context

**Language/Version**: 
  - Frontend: TypeScript 5.x with React 18.x
  - Backend: TypeScript 5.x with Node.js 20.x LTS

**Primary Dependencies**: 
  - Frontend: React 18, React Router, Axios, date-fns, Decimal.js (for precision)
  - Backend: NestJS 10.x, TypeORM 0.3.x, class-validator, class-transformer
  - Database: PostgreSQL 15+

**Storage**: PostgreSQL with TypeORM migrations, using DECIMAL/NUMERIC types for amounts

**Testing**: 
  - Frontend: Vitest + React Testing Library
  - Backend: Jest + Supertest for API integration tests
  - E2E: Playwright (optional for Phase 2)

**Target Platform**: 
  - Backend: Linux/Docker containers, Node.js runtime
  - Frontend: Modern browsers (Chrome 90+, Firefox 88+, Safari 14+)
  - Development: Local Docker Compose for PostgreSQL

**Project Type**: Web application (frontend + backend)

**Performance Goals**: 
  - API response time: <200ms p95 for CRUD operations
  - Dashboard calculations: <1s for 10k transactions
  - CSV export: <5s for 10k transactions
  - Frontend initial load: <3s on 3G connection

**Constraints**: 
  - Single-user application (no authentication layer)
  - No over-engineering: Simple REST APIs, no GraphQL/gRPC
  - Frontend must work offline (localStorage fallback for read operations)
  - Financial precision: DECIMAL(12,2) for all amounts, Decimal.js in calculations

**Scale/Scope**: 
  - Single user managing personal finances
  - Expected: 100-1000 transactions per month
  - Design capacity: 10,000 transactions
  - 3 main screens: Transaction List, Dashboard, Transaction Form
  - 8 predefined categories + unlimited custom categories

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle I: Data Integrity First

**Status**: ✅ PASS

- ✅ PostgreSQL DECIMAL(12,2) type ensures fixed-point arithmetic
- ✅ TypeORM column type `decimal` with precision 12, scale 2
- ✅ Decimal.js library in frontend for client-side calculations
- ✅ Database constraints: NOT NULL for amounts, CHECK (amount > 0)
- ✅ TypeORM foreign key constraints for category references
- ✅ Class-validator decorators enforce validation before persistence
- ✅ Immutability: Transactions have creation_timestamp, no UPDATE endpoint in MVP

**Phase 1 Re-check**: Verify data-model.md enforces all integrity constraints

### Principle II: User-Story Driven Development

**Status**: ✅ PASS

- ✅ Spec has 5 prioritized user stories (P1: 3 stories, P2: 1 story, P3: 1 story)
- ✅ Each story independently testable (confirmed in spec.md)
- ✅ MVP delivery possible with P1 stories only (create, categorize, dashboard)
- ✅ Tasks will be organized by user story (US1, US2, US3...)
- ✅ API endpoints align with user stories:
  - US1: POST/GET transactions
  - US2: POST/GET categories, PATCH transaction category
  - US3: GET dashboard summary
  - US4: GET transactions with filters
  - US5: GET transactions/export

**Phase 2 Check**: Verify tasks.md groups by user story priority

### Principle III: Privacy & Security

**Status**: ✅ PASS with Notes

- ✅ No authentication = simplified security model for single-user
- ✅ Input validation: class-validator on all DTOs
- ✅ Parameterized queries: TypeORM handles SQL injection prevention
- ✅ CSV export includes data sensitivity warning (FR-019)
- ✅ No logging of financial amounts (log transaction IDs only)
- ⚠️ **Note**: No auth means application assumes trusted environment (personal device)
- ✅ CORS configured for localhost only in development
- ✅ Frontend sanitizes user inputs (React auto-escapes)

**Justification for no auth**: Spec explicitly states single-user, local device usage. Adds auth in future if multi-device sync required.

### Principle IV: Test-First Development

**Status**: ✅ PASS

- ✅ Contract tests required: API endpoint tests with Supertest
- ✅ Integration tests required: Transaction creation flow, Dashboard calculation
- ✅ Unit tests required: 
  - Backend: Decimal calculation services
  - Frontend: Filter logic, date range calculations
- ✅ Test coverage for edge cases from spec.md (large amounts, boundary dates)
- ✅ Red-Green-Refactor cycle in task sequence:
  1. Write failing test
  2. Get user approval
  3. Implement to pass test

**Phase 2 Check**: Verify tasks.md includes test tasks before implementation tasks

### Principle V: Auditability & Traceability

**Status**: ✅ PASS

- ✅ No DELETE endpoint for transactions (spec Out of Scope confirms this)
- ✅ All entities have creation_timestamp
- ✅ Transaction modifications logged (category changes tracked via updated_at)
- ✅ Dashboard calculations reproducible from raw data (no cached aggregates)
- ✅ API logs: Request ID, endpoint, status code (but NOT amounts)
- ✅ Database migrations tracked in TypeORM migration files
- ✅ CSV export provides audit trail (user can keep historical snapshots)

**Phase 1 Re-check**: Verify data-model.md includes timestamp fields for all entities

### Overall Gate Status: ✅ PASS - Proceed to Phase 0 Research

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── main.ts                      # NestJS bootstrap
│   ├── app.module.ts                # Root module
│   ├── transactions/                # Transaction feature module
│   │   ├── transactions.module.ts
│   │   ├── transactions.controller.ts
│   │   ├── transactions.service.ts
│   │   ├── dto/
│   │   │   ├── create-transaction.dto.ts
│   │   │   └── filter-transaction.dto.ts
│   │   ├── entities/
│   │   │   └── transaction.entity.ts
│   │   └── transactions.service.spec.ts
│   ├── categories/                  # Category feature module
│   │   ├── categories.module.ts
│   │   ├── categories.controller.ts
│   │   ├── categories.service.ts
│   │   ├── dto/
│   │   │   └── create-category.dto.ts
│   │   ├── entities/
│   │   │   └── category.entity.ts
│   │   └── categories.service.spec.ts
│   ├── dashboard/                   # Dashboard aggregation module
│   │   ├── dashboard.module.ts
│   │   ├── dashboard.controller.ts
│   │   ├── dashboard.service.ts
│   │   ├── dto/
│   │   │   └── dashboard-summary.dto.ts
│   │   └── dashboard.service.spec.ts
│   ├── database/                    # Database configuration
│   │   ├── database.module.ts
│   │   └── migrations/
│   └── common/                      # Shared utilities
│       ├── decorators/
│       ├── filters/
│       └── pipes/
├── test/
│   ├── contract/                    # API contract tests
│   │   ├── transactions.e2e-spec.ts
│   │   ├── categories.e2e-spec.ts
│   │   └── dashboard.e2e-spec.ts
│   └── integration/                 # Integration tests
│       └── transaction-flow.spec.ts
├── package.json
├── tsconfig.json
├── nest-cli.json
└── .env.example

frontend/
├── src/
│   ├── main.tsx                     # React entry point
│   ├── App.tsx                      # Root component with routing
│   ├── pages/                       # Page components
│   │   ├── TransactionList.tsx      # US1, US4: List + Filter
│   │   ├── TransactionForm.tsx      # US1, US2: Create transaction
│   │   ├── Dashboard.tsx            # US3: Dashboard view
│   │   └── CategoryManagement.tsx   # US2: Manage categories
│   ├── components/                  # Reusable components
│   │   ├── TransactionItem.tsx
│   │   ├── CategorySelect.tsx
│   │   ├── DateRangePicker.tsx
│   │   ├── DashboardSummary.tsx
│   │   └── FilterPanel.tsx
│   ├── services/                    # API client services
│   │   ├── api.ts                   # Axios instance
│   │   ├── transactionService.ts
│   │   ├── categoryService.ts
│   │   ├── dashboardService.ts
│   │   └── exportService.ts         # US5: CSV export
│   ├── hooks/                       # Custom React hooks
│   │   ├── useTransactions.ts
│   │   ├── useCategories.ts
│   │   └── useDashboard.ts
│   ├── utils/                       # Utility functions
│   │   ├── decimal.ts               # Decimal.js wrappers
│   │   ├── dateHelpers.ts
│   │   └── csvExport.ts
│   ├── types/                       # TypeScript types
│   │   ├── Transaction.ts
│   │   ├── Category.ts
│   │   └── Dashboard.ts
│   └── __tests__/                   # Unit tests
│       ├── utils/
│       └── components/
├── public/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── .env.example

docker/
├── docker-compose.yml               # PostgreSQL + pgAdmin
└── postgres/
    └── init.sql                     # Initial schema + seed data

.github/
└── workflows/
    └── ci.yml                       # Optional: CI pipeline

README.md                            # Project overview
```

**Structure Decision**: 

Selected **Web Application** structure (Option 2) with separate `backend/` and `frontend/` directories. This separation:

1. **Aligns with user requirement**: "Frontend: React, Backend: NestJS" clearly indicates two separate concerns
2. **Independent deployment**: Frontend can be static hosted, backend as Node service
3. **Clear API boundary**: REST API contracts separate client and server logic
4. **Team scalability**: Different developers can work on frontend/backend independently
5. **Technology isolation**: Different build tools (Vite vs NestJS CLI), test frameworks, dependencies

Feature modules in backend follow NestJS conventions (module, controller, service, DTOs, entities). Frontend organized by architectural concerns (pages, components, services, hooks) aligned with React best practices.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
