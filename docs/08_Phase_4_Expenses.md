# Walkthrough: Phase 4 - Expenses Tracking

This document details the implementation of Phase 4: Expenses Tracking in the DaisyWallet backend.

---

## 1. Files Created
* [`backend/src/types/expense.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/types/expense.ts): Defines TypeScript interfaces for the Expense model, populated Category objects, and Paginated / Summary response payloads.
* [`backend/src/validators/expense.validator.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/validators/expense.validator.ts): Contains Zod validation schemas for logging, modifying, and filtering transactions.
* [`backend/src/services/expense.service.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/services/expense.service.ts): Handles database query execution, pagination offsets, filters (search, categories, payment methods, date ranges), soft deletes, and spent calculations.
* [`backend/src/controllers/expense.controller.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/controllers/expense.controller.ts): Implements handlers mapping HTTP payloads to services.
* [`backend/src/routes/expense.routes.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/routes/expense.routes.ts): Binds expense endpoints and protects them with validation and authentication.
* [`backend/src/database/migrations/012_expenses_add_payment_method.sql`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/database/migrations/012_expenses_add_payment_method.sql): SQL migration file that adds `payment_method` to the `expenses` table, configures indexes, and seeds missing system default categories without removing existing data.
* `docs/08_Phase_4_Expenses.md` (This document)

## 2. Files Modified
* [`backend/src/database/migrations/003_expenses.sql`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/database/migrations/003_expenses.sql): Updated table creation and indexes to directly integrate the `payment_method` column for clean setups.
* [`backend/src/routes/index.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/routes/index.ts): Registered the expense router under `/expenses`.

---

## 3. Database Schema Changes
* **Column Added**: `payment_method` (TEXT) added to `public.expenses`, check-constrained to: `cash`, `upi`, `card`, `wallet`, `bank_transfer` (default: `cash`).
* **Indexes Added**:
  * `idx_expenses_deleted_at` on `deleted_at`
  * `idx_expenses_category_id` on `category_id`
  * `idx_expenses_expense_date` on `expense_date` (DESC)
  * `idx_expenses_user_id` on `user_id`
* **Default Categories Seeded**: Safely inserted `Bills` (💡) and `Other` (📦) system default categories if they did not exist, leaving other existing categories untouched.

---

## 4. Expense Data Model
The API returns the Expense model with camelCase keys and a populated `category` block:
```json
{
  "id": "uuid-string",
  "title": "Uber Ride",
  "amount": 150,
  "note": "Trip to college",
  "emoji": "🚕",
  "paymentMethod": "upi",
  "expenseDate": "2026-07-17",
  "createdAt": "2026-07-17T06:00:00.000Z",
  "updatedAt": "2026-07-17T06:00:00.000Z",
  "category": {
    "id": "category-uuid-string",
    "name": "Transport",
    "emoji": "🚕",
    "color": "#CFEFFF"
  }
}
```

---

## 5. API Endpoints
All routes are prefixed with `/api/v1/expenses` and require JWT Bearer authentication.

| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :---: | :--- |
| **GET** | `/api/v1/expenses` | Yes | Retrieves list of user's active expenses (supports pagination, search, filters, sorting) alongside spent summary aggregates |
| **POST** | `/api/v1/expenses` | Yes | Logs a new expense transaction |
| **PUT** | `/api/v1/expenses/:id` | Yes | Updates an existing transaction |
| **DELETE**| `/api/v1/expenses/:id` | Yes | Performs a soft-delete (sets `deleted_at = now()`) |

---

## 6. Validation Rules (Zod Schemas)

### POST `/` Payload:
* `title`: Required string, 1–120 characters.
* `amount`: Required number, positive (> 0).
* `categoryId`: Required valid UUID string.
* `paymentMethod`: Required string, must be one of: `cash`, `upi`, `card`, `wallet`, `bank_transfer`.
* `expenseDate`: Optional YYYY-MM-DD format string.
* `emoji`: Optional string, max 10 characters.
* `note`: Optional string, max 500 characters, nullable.

### GET `/` Query Parameters:
* `page`, `limit`: Optional positive numbers (coerced from strings).
* `search`: Optional title search string.
* `categoryId`: Optional valid UUID string.
* `paymentMethod`: Optional enum value constraint check.
* `startDate`, `endDate`: Optional YYYY-MM-DD date range strings.
* `sortBy`: Optional enum constraint: `expenseDate`, `amount`, `createdAt` (default: `expenseDate`).
* `sortOrder`: Optional enum constraint: `asc`, `desc` (default: `desc`).

---

## 7. Sample Requests

### POST `/api/v1/expenses` (Log Expense)
```json
{
  "title": "Pizza Party",
  "amount": 450.50,
  "categoryId": "2a01f99c-e35f-40e1-bbcb-df436a5ef481",
  "paymentMethod": "upi",
  "expenseDate": "2026-07-17",
  "emoji": "🍕",
  "note": "Lunch with group friends"
}
```

### PUT `/api/v1/expenses/:id` (Update Expense)
```json
{
  "title": "Aesthetic stationery",
  "amount": 250
}
```

---

## 8. Sample Responses

### GET Expenses Listing & Aggregates (200 OK)
```json
{
  "success": true,
  "message": "Expenses retrieved successfully",
  "data": {
    "expenses": [
      {
        "id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3d4bad",
        "title": "Pizza Party",
        "amount": 450.5,
        "note": "Lunch with group friends",
        "emoji": "🍕",
        "paymentMethod": "upi",
        "expenseDate": "2026-07-17",
        "createdAt": "2026-07-17T06:15:00.000Z",
        "updatedAt": "2026-07-17T06:15:00.000Z",
        "category": {
          "id": "2a01f99c-e35f-40e1-bbcb-df436a5ef481",
          "name": "Food & Drinks",
          "emoji": "🍕",
          "color": "#FFB8D4"
        }
      }
    ],
    "summary": {
      "totalSpent": 450.5,
      "monthlySpent": 450.5,
      "transactionCount": 1
    },
    "pagination": {
      "page": 1,
      "limit": 20,
      "totalCount": 1,
      "totalPages": 1
    }
  }
}
```

### POST Create Expense (201 Created)
```json
{
  "success": true,
  "message": "Expense transaction created successfully",
  "data": {
    "expense": {
      "id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3d4bad",
      "title": "Pizza Party",
      "amount": 450.5,
      "note": "Lunch with group friends",
      "emoji": "🍕",
      "paymentMethod": "upi",
      "expenseDate": "2026-07-17",
      "createdAt": "2026-07-17T06:15:00.000Z",
      "updatedAt": "2026-07-17T06:15:00.000Z",
      "category": {
        "id": "2a01f99c-e35f-40e1-bbcb-df436a5ef481",
        "name": "Food & Drinks",
        "emoji": "🍕",
        "color": "#FFB8D4"
      }
    }
  }
}
```

### GET Expenses Failure - Invalid Payment Method (400 Bad Request)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "paymentMethod: paymentMethod must be one of: cash, upi, card, wallet, bank_transfer"
  ]
}
```

---

## 9. Testing Steps
Use Postman or Thunder Client to verify:
1. Obtain valid Bearer `accessToken` by performing a Login request.
2. **GET Category IDs**: Query system default categories from the DB or trigger a listing to identify a valid category UUID.
3. **Log Expense**: Send a `POST` request to `http://localhost:3001/api/v1/expenses` with a valid JSON payload.
4. **Filter & Sort**: Send a `GET` request to `http://localhost:3001/api/v1/expenses?search=Pizza&sortBy=amount&sortOrder=desc` with Bearer headers. Confirm listing filters and summary math.
5. **Update**: Send a `PUT` request to `http://localhost:3001/api/v1/expenses/:id` updating fields.
6. **Soft Delete**: Send a `DELETE` request to `http://localhost:3001/api/v1/expenses/:id`. Try querying the list again and confirm that the deleted expense is excluded and summary balances are updated.
