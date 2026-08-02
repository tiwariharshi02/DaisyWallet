# Walkthrough: Phase 6 - Dashboard & Analytics

This document details the implementation of Phase 6: Dashboard & Analytics in the DaisyWallet backend.

---

## 1. Files Created
* [`backend/src/types/dashboard.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/types/dashboard.ts): Defines TypeScript interfaces for the Dashboard Summary.
* [`backend/src/types/analytics.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/types/analytics.ts): Defines TypeScript interfaces for Category breakdowns, weekly and monthly spending trends, payment method usage, averages, and additional metrics.
* [`backend/src/services/dashboard.service.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/services/dashboard.service.ts): Implements dynamic business logic, monthly budget checks, safe spending recommendations, and the Financial Health Score heuristic.
* [`backend/src/services/analytics.service.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/services/analytics.service.ts): Implements aggregation algorithms grouping transactions by category, week, month, and payment method, daily average spent calculations, and completion metrics.
* [`backend/src/controllers/dashboard.controller.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/controllers/dashboard.controller.ts): Express handler for the dashboard summary.
* [`backend/src/controllers/analytics.controller.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/controllers/analytics.controller.ts): Express handler for spending analytics.
* [`backend/src/routes/dashboard.routes.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/routes/dashboard.routes.ts): Binds dashboard endpoints.
* [`backend/src/routes/analytics.routes.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/routes/analytics.routes.ts): Binds analytics endpoints.
* [`docs/PHASE_6_CHECKLIST.md`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/docs/PHASE_6_CHECKLIST.md): Tracks completion status of implementation.
* `docs/10_Phase_6_Dashboard_Analytics.md` (This document)

## 2. Files Modified
* [`backend/src/services/expense.service.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/services/expense.service.ts): Exported `DbExpenseRow` interface and `mapDbRowToExpense` mapper helper for reuse in dashboard/analytics.
* [`backend/src/services/goal.service.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/services/goal.service.ts): Exported `DbGoalRow`, `DbGoalContribution` and `mapDbRowToGoal` mapper helper for reuse in dashboard.
* [`backend/src/routes/index.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/routes/index.ts): Registered the new routes under `/dashboard` and `/analytics`.

---

## 3. Database Schema Integration
No new database schema alterations were required. The services dynamically read values from:
* `public.profiles` (for default `monthly_budget`)
* `public.monthly_budgets` (for current month's budget override and savings targets)
* `public.expenses` (with soft delete filters `deleted_at IS NULL` and date ranges)
* `public.savings_goals` (to extract targets, saved progress, and statuses)
* `public.goal_contributions` (to determine monthly savings totals)

---

## 4. Calculation Heuristics (Dynamic Services)

### Financial Health Score (Dashboard)
Aggregates five pillars scored 0-100 and computes the average:
1. **Budget Discipline**: Evaluates total spent against budget. Utilization $\le 80\%$ gets 100 points, $80\% - 100\%$ scales from $100$ down to $80$, and overspending penalizes the score linearly.
2. **Savings Progress**: Evaluates contributions against monthly savings targets. Fallback to 80 points if savings occur without explicit target.
3. **Goal Progress**: Average progress percentage across all active/overdue savings goals.
4. **Smart Habits**: Evaluates user discipline (staying within budget +30, having active goals +20, saving this month +30, logging at least 3 transactions +20).
5. **Spending Consistency**: Measures diversification. Score is penalized if a single large transaction eats more than 30% of total spent.

### Daily Safe Spending Recommendation (Dashboard)
* Days remaining in current calendar month: $D_{rem} = \text{Days in Month} - \text{Current Day}$.
* Formula: $\text{Safe Spend} = \text{Remaining Budget} / \max(1, D_{rem})$.

### Average Daily Spending (Analytics)
* Formula: $\text{Avg Daily Spend} = \text{Total Spent This Month} / \text{Current Day}$.

### Weekly Trends (Analytics)
* Divide the current calendar month into 4 standard blocks: Days 1–7 (Week 1), Days 8–14 (Week 2), Days 15–21 (Week 3), Days 22–end (Week 4). Group expenses in-memory and sum.

### Monthly Trends (Analytics)
* Query all transactions in the current calendar year, grouping sums by months (Jan to Dec).

---

## 5. API Endpoints
Protected by `authenticate` middleware.

| Method | Endpoint | Auth Required | Description |
| :--- | :--- | :---: | :--- |
| **GET** | `/api/v1/dashboard/summary` | Yes | Retrieves current monthly budget stats, health score, daily safe recommendations, recent 5 expenses, and top 3 goals |
| **GET** | `/api/v1/analytics/spending` | Yes | Retrieves spending breakdowns by category (percentages), weekly trend, monthly trend, payment methods, average spent, highest spent days/categories, and goal completion rate |

---

## 6. Sample Responses

### GET `/api/v1/dashboard/summary` (200 OK)
```json
{
  "success": true,
  "message": "Dashboard summary retrieved successfully",
  "data": {
    "summary": {
      "monthlyBudget": 20000,
      "totalSpent": 450.5,
      "remainingBudget": 19549.5,
      "budgetUtilizationPercentage": 2,
      "dailySafeSpendingRecommendation": 19549.5,
      "transactionCount": 1,
      "savingsAmount": 2500,
      "financialHealthScore": 84,
      "recentExpenses": [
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
      "topGoals": [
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
          "contributions": []
        }
      ],
      "currentMonthName": "July",
      "daysRemainingInMonth": 1
    }
  }
}
```

### GET `/api/v1/analytics/spending` (200 OK)
```json
{
  "success": true,
  "message": "Spending analytics retrieved successfully",
  "data": {
    "analytics": {
      "categoryBreakdown": [
        {
          "category": {
            "id": "2a01f99c-e35f-40e1-bbcb-df436a5ef481",
            "name": "Food & Drinks",
            "emoji": "🍕",
            "color": "#FFB8D4"
          },
          "spent": 450.5,
          "percentage": 100
        }
      ],
      "weeklySpendingTrend": [
        { "week": "Week 1", "spent": 0 },
        { "week": "Week 2", "spent": 0 },
        { "week": "Week 3", "spent": 450.5 },
        { "week": "Week 4", "spent": 0 }
      ],
      "monthlySpendingTrend": [
        { "month": "Jan", "spent": 0 },
        { "month": "Feb", "spent": 0 },
        { "month": "Mar", "spent": 0 },
        { "month": "Apr", "spent": 0 },
        { "month": "May", "spent": 0 },
        { "month": "Jun", "spent": 0 },
        { "month": "Jul", "spent": 450.5 },
        { "month": "Aug", "spent": 0 },
        { "month": "Sep", "spent": 0 },
        { "month": "Oct", "spent": 0 },
        { "month": "Nov", "spent": 0 },
        { "month": "Dec", "spent": 0 }
      ],
      "paymentMethodBreakdown": [
        {
          "method": "upi",
          "count": 1,
          "spent": 450.5,
          "percentage": 100
        },
        { "method": "cash", "count": 0, "spent": 0, "percentage": 0 },
        { "method": "card", "count": 0, "spent": 0, "percentage": 0 },
        { "method": "wallet", "count": 0, "spent": 0, "percentage": 0 },
        { "method": "bank_transfer", "count": 0, "spent": 0, "percentage": 0 }
      ],
      "averageDailySpending": 14.53,
      "highestSpendingCategory": {
        "category": {
          "id": "2a01f99c-e35f-40e1-bbcb-df436a5ef481",
          "name": "Food & Drinks",
          "emoji": "🍕",
          "color": "#FFB8D4"
        },
        "spent": 450.5
      },
      "highestSpendingDay": {
        "date": "2026-07-17",
        "spent": 450.5
      },
      "largestExpense": {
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
      },
      "totalSavingsContributions": 2500,
      "goalCompletionRate": 0
    }
  }
}
```

---

## 8. Testing Steps
Use Postman or Thunder Client:
1. Log in to obtain a JWT Bearer token.
2. Send a `GET` request to `http://localhost:3001/api/v1/dashboard/summary` passing the token in `Authorization: Bearer <token>`. Verify budget utilization metrics, safe spending numbers, and active top goals.
3. Send a `GET` request to `http://localhost:3001/api/v1/analytics/spending` with the Bearer token. Verify week-wise totals, payment method count, categories, daily average, and highest spent Day/Category elements match your recorded database entries.
