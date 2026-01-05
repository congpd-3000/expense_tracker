# Feature Specification: Expense Tracker Application

**Feature Branch**: `001-expense-tracker`  
**Created**: 2026-01-03  
**Status**: Draft  
**Input**: User description: "Ứng dụng theo dõi thu/chi, phân loại và báo cáo chi tiêu hằng tháng"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Create and Manage Transactions (Priority: P1)

Users can record their income and expenses as transactions with basic information (amount, description, date, type). This is the core value proposition - without transaction creation, the app has no data to work with.

**Why this priority**: This is the foundational feature. All other features depend on having transactions in the system. Users need to input their financial data before any analysis, categorization, or reporting can occur.

**Independent Test**: Can be fully tested by creating a new transaction with amount, description, date, and type (income/expense), then verifying it's stored and can be retrieved. Delivers immediate value by allowing users to track their spending.

**Acceptance Scenarios**:

1. **Given** user is on the transaction creation screen, **When** user enters amount "50000", description "Lunch", date "2026-01-03", and type "Expense", **Then** transaction is saved and appears in transaction list
2. **Given** user has existing transactions, **When** user views transaction list, **Then** all transactions are displayed with amount, description, date, and type
3. **Given** user selects a transaction, **When** user views transaction details, **Then** complete transaction information is displayed
4. **Given** user enters invalid amount (negative or non-numeric), **When** user attempts to save, **Then** validation error is shown and transaction is not saved

---

### User Story 2 - Categorize Transactions (Priority: P1)

Users can assign categories to their transactions (e.g., "Food", "Transport", "Salary", "Entertainment") to organize their spending and income. Categories can be predefined or user-created.

**Why this priority**: Categorization is essential for meaningful financial insights. Without categories, users cannot understand where their money is going. This must be in the MVP alongside transaction creation.

**Independent Test**: Can be tested by creating categories, assigning them to transactions, and verifying the assignment persists. Delivers value by enabling users to organize their financial data.

**Acceptance Scenarios**:

1. **Given** predefined categories exist (Food, Transport, Salary, Entertainment, Other), **When** user creates a transaction, **Then** user can select a category from the list
2. **Given** user is viewing a transaction, **When** user assigns or changes category, **Then** category is saved with the transaction
3. **Given** user wants a custom category, **When** user creates new category "Healthcare", **Then** category is added to selection list for future transactions
4. **Given** user has transactions with categories, **When** user views transaction list, **Then** each transaction displays its assigned category

---

### User Story 3 - View Dashboard with Time Filters (Priority: P1)

Users can view a summary dashboard showing total income, total expenses, and net balance for selected time periods (day, week, month). This provides quick financial overview.

**Why this priority**: The dashboard is the primary interface for users to understand their financial situation. Without time-based filtering, users cannot answer basic questions like "How much did I spend this month?" This completes the MVP trio: input data, organize it, see insights.

**Independent Test**: Can be tested by creating transactions across different dates, then switching between day/week/month views to verify calculations are correct for each period. Delivers value by showing users their financial health at a glance.

**Acceptance Scenarios**:

1. **Given** user has transactions for the current month, **When** user selects "Month" view, **Then** dashboard shows total income, total expenses, and net balance for current month
2. **Given** user is viewing monthly dashboard, **When** user switches to "Week" view, **Then** dashboard recalculates to show only current week's data
3. **Given** user is viewing weekly dashboard, **When** user switches to "Day" view, **Then** dashboard recalculates to show only today's data
4. **Given** user has no transactions for selected period, **When** dashboard loads, **Then** all totals show zero with message "No transactions for this period"
5. **Given** user has both income and expense transactions, **When** dashboard calculates net balance, **Then** net balance equals total income minus total expenses

---

### User Story 4 - Filter and Search Transactions (Priority: P2)

Users can filter transactions by category, date range, and type (income/expense), and search by description text. This helps users find specific transactions or analyze spending patterns.

**Why this priority**: While valuable, users can manually browse transactions without filtering. This is an enhancement that improves usability but isn't required for the core value proposition.

**Independent Test**: Can be tested by creating diverse transactions, then applying various filters and search terms to verify correct results are returned. Delivers value by saving users time when looking for specific transactions.

**Acceptance Scenarios**:

1. **Given** user has transactions with different categories, **When** user selects category filter "Food", **Then** only transactions with Food category are displayed
2. **Given** user has transactions across multiple months, **When** user selects date range "2025-12-01 to 2025-12-31", **Then** only December transactions are displayed
3. **Given** user has both income and expense transactions, **When** user filters by type "Expense", **Then** only expense transactions are displayed
4. **Given** user has transaction with description "Coffee at Starbucks", **When** user searches for "coffee", **Then** transaction appears in search results (case-insensitive)
5. **Given** user applies multiple filters (category + date range), **When** filters are active, **Then** only transactions matching all criteria are displayed

---

### User Story 5 - Export Transactions to CSV (Priority: P3)

Users can export their transaction data to a CSV file for backup, external analysis, or record-keeping purposes.

**Why this priority**: This is a convenience feature for data portability. Most users won't need this regularly. It's important for power users and data ownership but not critical for day-to-day usage.

**Independent Test**: Can be tested by creating transactions, triggering CSV export, and verifying the downloaded file contains correct data with proper formatting. Delivers value by giving users control over their data.

**Acceptance Scenarios**:

1. **Given** user has transactions in the system, **When** user clicks "Export to CSV", **Then** CSV file is downloaded with all transaction data
2. **Given** CSV export is generated, **When** user opens the file, **Then** columns include: Date, Description, Amount, Type (Income/Expense), Category
3. **Given** user has filtered transactions (e.g., by month), **When** user exports to CSV, **Then** exported file contains only filtered transactions
4. **Given** CSV contains financial data, **When** export is initiated, **Then** user sees warning message about data sensitivity before download begins

---

### Edge Cases

- What happens when user enters a very large amount (e.g., 999,999,999)?
- What happens when user creates transaction with future date?
- How does system handle transactions on the boundary of different time periods (e.g., 11:59 PM on last day of month)?
- What happens when user tries to create a category with duplicate name?
- What happens when user has no transactions and tries to export CSV?
- How does dashboard display when income equals expenses exactly (net = 0)?
- What happens when user searches with special characters or empty search term?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST allow users to create transactions with amount (decimal), description (text), date, and type (income/expense)
- **FR-002**: System MUST validate transaction amounts are positive decimal numbers with maximum 2 decimal places
- **FR-003**: System MUST validate transaction dates are valid calendar dates
- **FR-004**: System MUST store all transactions persistently so they survive application restarts
- **FR-005**: System MUST provide predefined categories: Food, Transport, Salary, Entertainment, Healthcare, Shopping, Bills, Other
- **FR-006**: System MUST allow users to create custom categories with unique names
- **FR-007**: System MUST allow users to assign exactly one category per transaction
- **FR-008**: System MUST calculate total income as sum of all income transactions for selected period
- **FR-009**: System MUST calculate total expenses as sum of all expense transactions for selected period
- **FR-010**: System MUST calculate net balance as total income minus total expenses
- **FR-011**: System MUST support three time period views: Day (current day), Week (current week starting Monday), Month (current calendar month)
- **FR-012**: System MUST allow users to filter transactions by category
- **FR-013**: System MUST allow users to filter transactions by custom date range
- **FR-014**: System MUST allow users to filter transactions by type (income/expense)
- **FR-015**: System MUST allow users to search transactions by description (case-insensitive, partial match)
- **FR-016**: System MUST support combining multiple filters simultaneously (AND logic)
- **FR-017**: System MUST export transactions to CSV format with columns: Date, Description, Amount, Type, Category
- **FR-018**: System MUST export only filtered transactions if filters are active, otherwise export all transactions
- **FR-019**: System MUST display warning message about data sensitivity before CSV download
- **FR-020**: System MUST handle zero transaction scenarios gracefully (display appropriate messages)
- **FR-021**: System MUST preserve decimal precision in all calculations (no rounding errors)
- **FR-022**: System MUST display currency amounts with consistent formatting (2 decimal places)

### Key Entities

- **Transaction**: Represents a single financial transaction (income or expense). Attributes: unique ID, amount (decimal), description (text), date, type (income/expense), category reference, creation timestamp
- **Category**: Represents a classification for transactions. Attributes: unique ID, name (text), is_predefined (boolean to distinguish system vs user-created), creation timestamp
- **Dashboard Summary**: A calculated view (not stored). Attributes: time period (day/week/month), total income, total expenses, net balance, transaction count

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can create a new transaction in under 30 seconds from opening the app
- **SC-002**: Dashboard calculations complete and display within 1 second for up to 10,000 transactions
- **SC-003**: Search and filter results return within 1 second for up to 10,000 transactions
- **SC-004**: Users can successfully categorize 100% of their transactions using predefined or custom categories
- **SC-005**: Dashboard displays accurate totals with zero rounding errors for all decimal calculations
- **SC-006**: CSV export completes within 5 seconds for up to 10,000 transactions
- **SC-007**: 95% of users can understand dashboard summary (income/expenses/balance) without additional help
- **SC-008**: Application works offline with all core features (create, categorize, view dashboard) without internet connection
- **SC-009**: All transaction data persists correctly through application restart (100% data retention)
- **SC-010**: Filter combinations return logically correct results (100% accuracy for AND logic)

## Assumptions

- Users manage personal finances only (single-user application, no multi-user/sharing features)
- All amounts are in single currency (no currency conversion needed)
- Date/time uses device local timezone
- No authentication required initially (single device, local storage)
- Transaction history is unlimited (no automatic archival or deletion)
- Categories have no hierarchy or parent-child relationships
- Dashboard only shows current period (no comparison with previous periods initially)
- Search is simple text matching (no advanced query language or regex)

## Out of Scope (for this feature)

- Budget setting and tracking
- Recurring transactions (automatic creation)
- Receipt photo attachments
- Bank account integration or automatic transaction import
- Multiple currency support
- Multi-user accounts or data sharing
- Cloud sync across devices
- Financial goal tracking
- Investment tracking
- Debt management
- Bill reminders or notifications
- Analytics graphs/charts (only numerical summaries in dashboard)
- Category-based spending limits
- Transaction editing after creation (only creation and viewing for MVP)
- Transaction deletion (follows constitution Principle V - audit trail)
