# Walkthrough: Phase 8 - Daisy AI & Mascot Services

This document details the implementation of Phase 8: Daisy AI & Mascot Services in the DaisyWallet backend.

---

## 1. Files Created
* [`backend/src/types/daisy.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/types/daisy.ts): Defines TypeScript interfaces for User Context, Chat Message payloads, and Affordability verifications.
* [`backend/src/validators/daisy.validator.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/validators/daisy.validator.ts): Validation schemas utilizing Zod.
* [`backend/src/services/daisy.service.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/services/daisy.service.ts): Dynamic context gathering, rules response engine, and purchase affordability evaluation.
* [`backend/src/controllers/daisy.controller.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/controllers/daisy.controller.ts): Express controllers for chatbot interactions and affordability checks.
* [`backend/src/routes/daisy.routes.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/routes/daisy.routes.ts): Binds Daisy AI endpoints to handlers.
* `docs/12_Phase_8_Daisy_AI.md` (This document)

## 2. Files Modified
* [`backend/src/routes/index.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/routes/index.ts): Registered `/daisy` routes.
* [`docs/DATABASE_SCHEMA.md`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/docs/DATABASE_SCHEMA.md): Updated database schema mappings and metadata.
* [`docs/NEXT_STEPS.md`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/docs/NEXT_STEPS.md): Updated with project completion details.

---

## 3. Architecture & Context Gathering
The service layer aggregates the user's complete financial state in parallel to feed the chat rules engine and affordability checks:
1. `getProfile()` -> Retrieves currency preferences and fallback limits.
2. `getDashboardSummary()` -> Retrieves remaining budgets and utilization indicators.
3. `getSpendingAnalytics()` -> Retrieves averages and highest category details.
4. `getMonthlyReport()` -> Retrieves dynamic financial personalities and scores.
5. `calculateAchievements()` -> Evaluates active gamified badges unlocked.

---

## 4. Affordability Calculations
Computes purchase impact dynamically:
* **NOT_RECOMMENDED**: Triggered if the purchase exceeds the remaining monthly budget. Pushes verdict `no`, logs to `affordability_checks`, and recommends saving over a 4-week span.
* **CAUTION**: Triggered if utilization pushes past 80% or if the item costs more than 50% of the remaining cushion. Verdict `maybe`, logs to `affordability_checks`, and recommends saving over a 2-week span.
* **AFFORDABLE**: Triggered if the item comfortably fits the budget. Verdict `yes`, logs to `affordability_checks`.

---

## 5. Future AI Readiness
The response engine is designed with separate concerns:
```
buildFinancialContext() -> Compiles all structured user data
      ↓
generateResponse()     -> Generates chat response (Currently rule-based, easily swappable for LLMs later)
```

---

## 6. Endpoints & Sample Responses

### POST `/api/v1/daisy/chat`
* **Request**:
  ```json
  { "message": "How much did I spend this month?" }
  ```
* **Response**:
  ```json
  {
    "success": true,
    "message": "Chat reply generated successfully.",
    "data": {
      "reply": "Hi John! You've spent INR 450.5 this month across 1 transactions. Out of your INR 20000 monthly budget, you have INR 19549.5 remaining. Your overall budget utilization is at 2%.",
      "suggestions": ["Show my category breakdown", "Explain my financial personality", "Give me savings advice"],
      "contextUsed": {
        "dashboard": { ... }
      }
    }
  }
  ```

### POST `/api/v1/daisy/affordability`
* **Request**:
  ```json
  {
    "price": 1000,
    "category": "Shopping",
    "description": "Premium Sunglasses"
  }
  ```
* **Response**:
  ```json
  {
    "success": true,
    "message": "Affordability calculated successfully.",
    "data": {
      "status": "AFFORDABLE",
      "remainingBudgetAfterPurchase": 18549.5,
      "budgetUtilizationAfterPurchase": 7,
      "impactOnGoals": "Low",
      "suggestedWeeklySavings": 0,
      "recommendation": "This purchase fits comfortably within your remaining monthly budget.",
      "explanation": "You have a healthy remaining budget of INR 19549.5. After purchasing Premium Sunglasses, you will still have INR 18549.5 left and your utilization will rise to 7%."
    }
  }
  ```

---

## 7. DB Logging Flow
* **Chat Message Logs**: Handled via `public.daisy_chat_sessions` and `public.daisy_chat_history` tables. The service automatically resolves the most recent session or creates a new one, keeping message history saved.
* **Affordability Logs**: Logged inside the `public.affordability_checks` table with mapped verdicts (`yes`, `maybe`, `no`) and calculated budget health indicators (`excellent`, `good`, `fair`, `poor`).
