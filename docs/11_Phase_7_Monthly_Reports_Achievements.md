# Walkthrough: Phase 7 - Monthly Reports & Achievements

This document details the implementation of Phase 7: Monthly Reports & Achievements in the DaisyWallet backend.

---

## 1. Files Created
* [`backend/src/types/report.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/types/report.ts): Defines TypeScript interfaces for the Monthly Report and Personality.
* [`backend/src/types/achievement.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/types/achievement.ts): Defines TypeScript interfaces for dynamic user Achievements.
* [`backend/src/types/notification.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/types/notification.ts): Defines TypeScript interfaces for user Notifications and preferences flags.
* [`backend/src/services/report.service.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/services/report.service.ts): Implements report aggregation, category cushions, advice engines, and financial personality heuristics.
* [`backend/src/services/achievement.service.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/services/achievement.service.ts): Dynamic achievements status (locked/unlocked) and earliest unlock date computations.
* [`backend/src/services/notification.service.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/services/notification.service.ts): Resolves notifications feeds, unread indicators, and update preference flags.
* [`backend/src/validators/notification.validator.js`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/validators/notification.validator.ts): Input schemas validation utilizing Zod.
* [`backend/src/controllers/report.controller.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/controllers/report.controller.ts): Routes reports, personality, and achievements controller.
* [`backend/src/controllers/notification.controller.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/controllers/notification.controller.ts): Routes notifications listing and updates preferences controller.
* [`backend/src/routes/report.routes.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/routes/report.routes.ts): Routing for monthly reports.
* [`backend/src/routes/personality.routes.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/routes/personality.routes.ts): Routing for financial personality.
* [`backend/src/routes/achievement.routes.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/routes/achievement.routes.ts): Routing for dynamic achievements.
* [`backend/src/routes/notification.routes.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/routes/notification.routes.ts): Routing for notifications GET & PUT.
* [`backend/src/database/migrations/013_add_daisy_tip_notification_type.sql`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/database/migrations/013_add_daisy_tip_notification_type.sql): Migration updating check constraints.
* `docs/11_Phase_7_Monthly_Reports_Achievements.md` (This document)

## 2. Files Modified
* [`backend/src/database/migrations/008_notifications.sql`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/database/migrations/008_notifications.sql): Updated base table creation with native `'daisy_tip'` type constraint.
* [`backend/src/routes/index.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/routes/index.ts): Mounted new routes under `/report`, `/personality`, `/achievements`, and `/notifications`.

---

## 3. Dynamic Calculation Mechanics

### A. Financial Health Score
Dynamically aggregates five pillars (0–100) and computes the average:
1. **Budget Discipline**: Utilization percentage metrics (100 points for utilization $\le 80\%$, penalty curves for overspending).
2. **Savings Progress**: Scale contributions relative to savings target constraints.
3. **Goal Progress**: Average progress percentage across active goal thresholds.
4. **Smart Habits**: Binary rule matches (+30 budget adherence, +20 active goal existence, +30 savings contribution, +20 logging activity).
5. **Spending Consistency**: Ratio of largest single expense to total spent (cushions for diversified allocations).

### B. Financial Personality Heuristics
Analyzes spending behavior, budget utilization, savings rate, and goal deadline statuses:
* **Daisy's Favorite**: Score $\ge 90$ with clean financial tracks.
* **Plush Protector**: Utilization $\le 85\%$, high logging activity (at least 5 transactions).
* **Cozy Saver**: Savings rate $\ge 25\%$ or $\ge 3$ goal contribution deposits.
* **Snackie Sweetheart**: Spent $\ge 30\%$ of total budget on food, drinks, or cafes.
* **Shopping Bunny**: Spent $\ge 25\%$ of total budget on shopping.
* **Oopsie Chick**: Utilization $> 100\%$ (overspent) or has overdue goals.
* **Berry Balanced**: Default fallback representing balanced spending/saving.

### C. Achievement Unlocks
Calculated dynamically based on history:
* **First Expense**: Logs $\ge 1$ transaction. Date = earliest transaction date.
* **Budget Master**: Spends $\le$ budget with budget $> 0$. Date = latest transaction date.
* **Savings Star**: Monthly goal deposits $> 0$. Date = earliest deposit.
* **Goal Crusher**: Completed goals $\ge 1$. Date = goal completion timestamp.
* **Consistent Saver**: Deposit count $\ge 3$. Date = 3rd deposit timestamp.
* **Smart Spender**: Budget utilization between $10\%$ and $80\%$. Date = latest transaction date.
* **Expense Tracker**: Transaction count $\ge 5$. Date = 5th transaction date.
* **Monthly Champion**: Overall Financial Health Score $\ge 85$. Date = current day.

---

## 4. API Endpoints
All endpoints are protected under the session auth check.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| **GET** | `/api/v1/report/monthly` | Computes dynamic report aggregates, category buffers, and Daisy's personalized tips |
| **GET** | `/api/v1/personality` | Computes user's financial personality badge, description, score, and tips |
| **GET** | `/api/v1/achievements` | Returns locks, unlocking dates, badges, and names for all achievements |
| **GET** | `/api/v1/notifications` | Returns user notifications and unread feed counts |
| **PUT** | `/api/v1/notifications` | Updates preferences flags in the user profile's JSONB block |

---

## 5. Sample Payloads

### GET `/api/v1/personality` (200 OK)
```json
{
  "success": true,
  "message": "Financial personality retrieved successfully",
  "data": {
    "personality": {
      "title": "Cozy Saver",
      "description": "You love tucking money away and building a soft financial cushion.",
      "badge": "🌸",
      "reason": "You saved a high percentage of your budget and contributed consistently to your goals.",
      "score": 86,
      "improvementSuggestions": [
        "Automate your goal contributions to make savings even more effortless.",
        "Explore high-yield options to keep your growing savings cushion cozy."
      ]
    }
  }
}
```

### PUT `/api/v1/notifications` (200 OK)
```json
{
  "success": true,
  "message": "Notification preferences updated successfully",
  "data": {
    "preferences": {
      "budgetAlerts": true,
      "goalReminders": true,
      "monthlyReports": true,
      "achievements": false,
      "overspendingAlerts": true
    }
  }
}
```
