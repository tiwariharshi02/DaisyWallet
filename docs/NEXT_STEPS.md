# Project Handoff & Next Steps

This document provides a handoff summary for the next AI assistant to continue development of the DaisyWallet backend without needing the previous conversation history.

---

## 1. Current Project Status
* **Phase 1 (Backend Foundation)**: Complete.
* **Phase 2 (Authentication)**: Complete.
* **Phase 3 (User Profile & Settings)**: Complete.

## 2. Completed Phases
* **Phase 1**: Configured Express.js, TypeScript, Supabase connections, Helmet, CORS, Morgan logger, rate limiters, global error handling, and health checks.
* **Phase 2**: Completed signup, login, logout, and token me checks under `/api/v1/auth/`.
* **Phase 3**: Completed User Profile GET and PUT endpoints under `/api/v1/user/profile`. Modified the default schema to support `onboarding_completed_at` (TIMESTAMPTZ) instead of a boolean value, and mapped database fields to camelCase output fields.

## 3. Remaining Phases
* **Phase 4**: Expenses Tracking (CRUD operations, category mapping filters, search).
* **Phase 5**: Savings Goals (CRUD operations, target estimation, contributions logging).
* **Phase 6**: Dashboard & Analytics (weekly spend charts, category budget allocations, MoM analysis).
* **Phase 7**: Monthly Reports & Achievements (streaks, financial health score computations, streaks).
* **Phase 8**: Daisy AI & Mascot services (Chatbot logic, "Can I Afford This?" estimations).

---

## 4. Backend Architecture & Folder Structure
DaisyWallet uses a clean modular architecture:
```
backend/
    src/
        config/         # env parsing, Supabase administrative client init
        controllers/    # HTTP Controllers (auth.controller.ts, profile.controller.ts)
        database/       # Schema files, tables migrations (migrations/)
        middleware/     # Auth checks, input validators, logging, errors
        models/         # Core schemas/types definitions
        routes/         # Route routers (auth.routes.ts, profile.routes.ts, index.ts)
        services/       # Business logic (auth.service.ts, profile.service.ts)
        types/          # declaration merging, TS schemas (profile.ts, auth.ts)
        utils/          # AppError class, async controller wrappers
        validators/     # Zod payload request validators (profile.validator.ts)
        app.ts          # Express setup
        server.ts       # HTTP Server launcher
```

### Key Architectural Decisions
* **API Versioning**: All active features are versioned under `/api/v1/`.
* **No Database Persistence for Computed Values**: Values like Financial Score, Financial Personality, remaining days for goals, and budget utilization are calculated dynamically by services.
* **Structured Settings**: User profiles store preferences (e.g. notifications, themes, currencies) in JSONB or code-validated fields rather than hardcoded UI elements.
* **RLS Policies**: Profile table reads/writes enforce security ownership by querying only `id = req.user.id`.

---

## 5. Existing Endpoints

| Method | Endpoint | Auth Required | Payload / Query | Description |
| :--- | :--- | :---: | :---: | :--- |
| **GET** | `/health` | No | *None* | Root health check |
| **GET** | `/api/v1/health` | No | *None* | Versioned health check |
| **POST** | `/api/v1/auth/signup` | No | `{ name, email, password }` | Register user & create profile |
| **POST** | `/api/v1/auth/login` | No | `{ email, password }` | Authenticate & get JWT tokens |
| **POST** | `/api/v1/auth/logout` | Yes | *Bearer Token* | Terminate session & invalidate token |
| **GET** | `/api/v1/auth/me` | Yes | *Bearer Token* | Retrieve profile & creation timestamp |
| **GET** | `/api/v1/user/profile` | Yes | *Bearer Token* | Retrieve complete user profile details |
| **PUT** | `/api/v1/user/profile` | Yes | `{ fullName, avatarUrl, currency, monthlyBudget, theme, onboardingCompletedAt, notificationPreferences }` | Update user profile details |

---

## 6. Dependencies Installed
* **Express.js**, **TypeScript**, **Morgan**, **Helmet**, **CORS**, **Express Rate Limit**, **Supabase JS Client**, **Zod**, **BCrypt**, **JSONWebToken**.

---

## 7. Coding Conventions & Standards
1. **ES Modules (`"type": "module"`)**: Import files with relative extensions, e.g. `import x from './file.js'`.
2. **Standardized Responses**:
   * **Success (HTTP 200/201)**:
     ```json
     { "success": true, "message": "...", "data": {} }
     ```
   * **Failure (HTTP 4xx/5xx)**:
     ```json
     { "success": false, "message": "Validation failed/Error description", "errors": ["Detail 1", "Detail 2"] }
     ```
3. **No placeholders/TODOs**: All code added must be fully functional and compile cleanly.
4. **TypeScript Verification**: All changes must typecheck using `npm run typecheck` and compile using `npm run build` without warnings.

---

## 8. Exact Prompt to Begin Phase 4
Copy and paste this prompt to the next AI assistant:

```text
You are continuing development of the DaisyWallet backend.

Phase 1 (Backend Foundation), Phase 2 (Authentication), and Phase 3 (User Profile & Settings) are fully completed, verified, and compiling successfully.

Please load the handoff documentation inside docs/NEXT_STEPS.md and docs/DATABASE_SCHEMA.md to understand the current architecture and state.

Your goal is to implement Phase 4: Expenses Tracking.

Specifically, implement the following endpoints and features under /api/v1/expenses:

1. GET    /api/v1/expenses  (Retrieve transaction logs for the authenticated user, supporting optional search queries, category filters, and descending date order. Resolve database IDs to category objects).
2. POST   /api/v1/expenses  (Allow logging new transactions including title, amount, emoji, note, categoryId, paymentMethod, and date. Validate inputs with Zod).
3. DELETE /api/v1/expenses/:id  (Enable soft-deleting a transaction by setting deleted_at to now() and confirming ownership).

Requirements:
- Integrate with public.expenses and public.expense_categories database tables using the supabaseAdmin client.
- Protect all expense routes using the existing authenticate middleware.
- Return responses using the standardized formatting (success message & data block or failure message & errors array).
- Verify typecheck and build pass cleanly.

Do not start Phase 5 automatically. Once compile checks pass, explain your changes and stop to wait for user approval.
```
