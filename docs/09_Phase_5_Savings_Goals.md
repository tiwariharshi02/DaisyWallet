# Walkthrough: Phase 5 - Savings Goals

This document details the implementation of Phase 5: Savings Goals in the DaisyWallet backend.

---

## 1. Files Created
* [`backend/src/types/goal.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/types/goal.ts): Defines TypeScript interfaces for the Goal model, GoalContribution model, and Paginated responses.
* [`backend/src/validators/goal.validator.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/validators/goal.validator.ts): Contains Zod validation schemas for creating, updating, depositing savings, and filtering goals.
* [`backend/src/services/goal.service.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/services/goal.service.ts): Handles database query execution, pagination offsets, filters (status), sorting (deadline, targetAmount, createdAt), soft deletes, and computed savings math.
* [`backend/src/controllers/goal.controller.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/controllers/goal.controller.ts): Implements handlers mapping HTTP payloads to services.
* [`backend/src/routes/goal.routes.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/routes/goal.routes.ts): Binds goals endpoints and protects them with validation and authentication.
* `docs/09_Phase_5_Savings_Goals.md` (This document)

## 2. Files Modified
* [`backend/src/routes/index.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/routes/index.ts): Registered the goals router under `/goals`.

---

## 3. Database Integration
We integrate directly with the following existing database structures (defined in migration `005_savings_goals.sql`):
* `public.savings_goals` table
* `public.goal_contributions` table
* Database Trigger `goal_contributions_sync_saved`: Fires `after insert or update or delete` on `goal_contributions` to automatically recalculate and sync `saved_amount` on `savings_goals`.
* Database Trigger `savings_goals_check_completion`: Fires `before insert or update` on `savings_goals` to automatically update the base database status field to `completed` if target is reached.

*Note: No manual edits were required in the DB schema file for this phase as tables and triggers were already correctly configured.*

---

## 4. Goal Data Model
The API returns the Goal model with camelCase keys, computed properties, and populated contributions list:
```json
{
  "id": "uuid-string",
  "name": "Pink Dress",
  "emoji": "👗",
  "color": "#F8C8DC",
  "targetAmount": 2000,
  "savedAmount": 500,
  "remainingAmount": 1500,
  "progressPercentage": 25,
  "deadline": "2026-12-31",
  "remainingDays": 167,
  "status": "Active",
  "createdAt": "2026-07-17T06:00:00.000Z",
  "updatedAt": "2026-07-17T06:00:00.000Z",
  "contributions": [
    {
      "id": "contribution-uuid-string",
      "goalId": "uuid-string",
      "amount": 500,
      "note": "First contribution deposit",
      "contributedAt": "2026-07-17T06:05:00.000Z"
    }
  ]
}
```

### Calculated/Dynamic Properties (Calculated in Service Layer):
* `progressPercentage`: Rounded integer calculated as `(savedAmount / targetAmount) * 100` (up to 150%).
* `remainingAmount`: Calculated as `Math.max(0, targetAmount - savedAmount)`.
* `remainingDays`: Rounded days difference between the current system date and the `deadline` date (null if no deadline).
* `status`:
  * `"Completed"` if `savedAmount >= targetAmount`.
  * `"Overdue"` if `savedAmount < targetAmount` and `deadline` is in the past.
  * `"Active"` otherwise.

---

## 5. API Endpoints
All routes are prefixed with `/api/v1/goals` and require JWT Bearer authentication.

| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :---: | :--- |
| **GET** | `/api/v1/goals` | Yes | List active savings goals (supports page, limit, status filters, sorting, and automatically excludes archived goals by default) |
| **POST** | `/api/v1/goals` | Yes | Creates a new savings goal |
| **PUT** | `/api/v1/goals/:id` | Yes | Updates savings goal parameters, or logs a new savings contribution if `amount` is provided |
| **DELETE**| `/api/v1/goals/:id` | Yes | Soft-deletes a savings goal (sets `deleted_at = now()`) |

---

## 6. Validation Rules (Zod Schemas)

### POST `/` Payload:
* `name`: Required string, 1–120 characters.
* `emoji`: Optional string, max 10 characters.
* `color`: Required string, hex color pattern matching hex code syntax.
* `targetAmount`: Required number, positive (> 0).
* `deadline`: Optional YYYY-MM-DD date string.

### PUT `/:id` Payload:
* `name`, `emoji`, `color`, `targetAmount`, `deadline`: Optional versions of create fields.
* `status`: Optional enum `['active', 'completed', 'archived']`.
* `amount`: Optional number, positive (> 0) (Logs a savings contribution).
* `note`: Optional string, max 300 characters (Contribution note).

---

## 7. Sample Requests

### POST `/api/v1/goals` (Create Goal)
```json
{
  "name": "Headphones",
  "emoji": "🎧",
  "color": "#F8C8DC",
  "targetAmount": 15000,
  "deadline": "2026-08-20"
}
```

### PUT `/api/v1/goals/:id` (Add Savings Deposit Contribution)
```json
{
  "amount": 2500,
  "note": "Savings from pocket money"
}
```

---

## 8. Sample Responses

### GET Goals Listing (200 OK)
```json
{
  "success": true,
  "message": "Savings goals retrieved successfully",
  "data": {
    "goals": [
      {
        "id": "5a2ebd3d-4c8d-4fad-9bdd-2b0d7b3d4bad",
        "name": "Headphones",
        "emoji": "🎧",
        "color": "#F8C8DC",
        "targetAmount": 15000,
        "savedAmount": 2500,
        "remainingAmount": 12500,
        "progressPercentage": 17,
        "deadline": "2026-08-20",
        "remainingDays": 34,
        "status": "Active",
        "createdAt": "2026-07-17T06:30:00.000Z",
        "updatedAt": "2026-07-17T06:32:00.000Z",
        "contributions": [
          {
            "id": "8c0a2b3d-4c8d-4fad-9bdd-2b0d7b3d4bad",
            "goalId": "5a2ebd3d-4c8d-4fad-9bdd-2b0d7b3d4bad",
            "amount": 2500,
            "note": "Savings from pocket money",
            "contributedAt": "2026-07-17T06:32:00.000Z"
          }
        ]
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "totalCount": 1,
      "totalPages": 1
    }
  }
}
```

---

## 9. Testing Steps
Use Postman or Thunder Client to verify:
1. Log in to get Bearer token.
2. **Create Goal**: `POST http://localhost:3001/api/v1/goals` with target amount and a future deadline.
3. **Check Listing**: `GET http://localhost:3001/api/v1/goals`. Verify `remainingDays`, `remainingAmount`, `progressPercentage`, and `status = Active` computed values.
4. **Deposit Savings**: `PUT http://localhost:3001/api/v1/goals/:id` passing `{ "amount": 5000, "note": "Cash deposit" }`. Verify the returning object has updated `savedAmount = 5000` (computed automatically via database triggers).
5. **Soft Delete**: `DELETE http://localhost:3001/api/v1/goals/:id`. Run GET listing to verify that it is excluded.
