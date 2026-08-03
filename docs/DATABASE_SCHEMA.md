# DaisyWallet Database Schema

This document details the database schema (PostgreSQL via Supabase) for the DaisyWallet backend.

---

## Shared Database Utilities

### Trigger: Auto-Update `updated_at`
Updates the modified row's `updated_at` timestamp to the current database time on edit:
```sql
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;
```

---

## 1. Table: `profiles`
Extends `auth.users` with user-specific preferences and profile details.

### Columns
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, REFERENCES `auth.users (id)` | Matches Supabase Auth User ID |
| `full_name` | TEXT | DEFAULT '', max length 100 | The user's full name |
| `email` | TEXT | DEFAULT '', max length 255 | The user's email address (read-only) |
| `avatar_url` | TEXT | Nullable | Public URL to the profile picture |
| `role` | TEXT | DEFAULT 'user', check: `user`, `admin` | User authorization role |
| `theme` | TEXT | DEFAULT 'default', check: `default`, `blossom`, `lavender`, `mint`, `sunset` | UI theme name |
| `currency` | TEXT | DEFAULT 'INR', check: length = 3 | 3-letter ISO currency code |
| `monthly_budget` | NUMERIC | DEFAULT 0, >= 0 | User's monthly income / budget limit |
| `notification_preferences` | JSONB | DEFAULT structured JSON | User notification preference flags |
| `onboarding_completed_at` | TIMESTAMPTZ | Nullable | Timestamp of onboarding completion |
| `created_at` | TIMESTAMPTZ | DEFAULT now() | Profile creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT now() | Last update timestamp |
| `deleted_at` | TIMESTAMPTZ | Nullable | Soft-delete timestamp |

### Indexes
* `idx_profiles_email` (email) - Unique index where `deleted_at` is null.
* `idx_profiles_deleted_at` (deleted_at) - Index where profile is soft-deleted.

### Triggers
* `profiles_set_updated_at`: Fires `before update` to execute `public.set_updated_at()`.
* `on_auth_user_created`: Fires `after insert` on `auth.users` to execute `public.handle_new_user()`.

### Row Level Security (RLS) Policies
* `profiles_select_own`: Select allowed only if `auth.uid() = id` and profile not soft-deleted.
* `profiles_update_own`: Update allowed only if `auth.uid() = id` and profile not soft-deleted.
* `profiles_insert_own`: Insert allowed only if `auth.uid() = id`.

---

## 2. Table: `expense_categories`
Stores expense categories (system defaults + user-specific overrides).

### Columns
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique ID |
| `user_id` | UUID | REFERENCES `profiles (id)` on delete cascade | Owner ID (NULL for system default) |
| `name` | TEXT | Max length 80 | Display name |
| `slug` | TEXT | Max length 80 | URL-friendly name |
| `emoji` | TEXT | DEFAULT '📌', max length 10 | Emoji representation |
| `color` | TEXT | Matches hex regex `^#[0-9A-Fa-f]{6}$` | Light UI color |
| `dark_color` | TEXT | Matches hex regex `^#[0-9A-Fa-f]{6}$` | Contrast UI color |
| `sort_order` | INT | DEFAULT 0 | Sorting rank |
| `is_system` | BOOLEAN | DEFAULT false | true if default category |
| `is_active` | BOOLEAN | DEFAULT true | active status flag |
| `created_at` | TIMESTAMPTZ | DEFAULT now() | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT now() | Last update timestamp |
| `deleted_at` | TIMESTAMPTZ | Nullable | Soft-delete timestamp |

### Triggers
* `expense_categories_set_updated_at`: Updates `updated_at` before update.

### RLS Policies
* `expense_categories_select`: Allowed if `is_system = true` or `user_id = auth.uid()`.
* `expense_categories_insert_own`: Allowed if `user_id = auth.uid()` and `is_system = false`.
* `expense_categories_update_own`: Allowed if `user_id = auth.uid()`, `is_system = false`, and not deleted.
* `expense_categories_delete_own`: Allowed if `user_id = auth.uid()` and `is_system = false`.

---

## 3. Table: `expenses`
Records user spending transactions.

### Columns
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY | Unique ID |
| `user_id` | UUID | REFERENCES `profiles (id)` | Transaction owner |
| `category_id` | UUID | REFERENCES `expense_categories (id)` | Category reference |
| `emoji` | TEXT | DEFAULT '📌' | Icon emoji |
| `title` | TEXT | Max length 120 | Short description |
| `note` | TEXT | Max length 500 | Optional longer notes |
| `amount` | NUMERIC | > 0 | Spent amount |
| `payment_method` | TEXT | DEFAULT 'cash', check: `cash`, `upi`, `card`, `wallet`, `bank_transfer` | Payment method used |
| `expense_date` | DATE | DEFAULT current_date | Transaction date |
| `created_at` | TIMESTAMPTZ | DEFAULT now() | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT now() | Last update timestamp |
| `deleted_at` | TIMESTAMPTZ | Nullable | Soft-delete timestamp |

### Indexes
* `idx_expenses_user_date` (user_id, expense_date DESC)
* `idx_expenses_user_category` (user_id, category_id)
* `idx_expenses_user_created` (user_id, created_at DESC)
* `idx_expenses_search` (GIN index on `to_tsvector('english', title || ' ' || note)`)
* `idx_expenses_deleted_at` (deleted_at) - speeds up soft-delete queries filtering.
* `idx_expenses_category_id` (category_id) - general index on category.
* `idx_expenses_expense_date` (expense_date desc) - sorted dates index.
* `idx_expenses_user_id` (user_id) - quick owner identification index.

---

## 4. Table: `monthly_budgets`
Specifies budget targets and savings allocations per month.

### Columns
* `id` (UUID): Primary Key.
* `user_id` (UUID): Reference to `profiles`.
* `year` (INT): Budget year (2000–2100).
* `month` (INT): Budget month (1–12).
* `total_amount` (NUMERIC): Overall budget limit.
* `savings_target` (NUMERIC): Monthly savings target.

---

## 5. Table: `category_budget_allocations`
Allocates budget limits to specific expense categories for a month.

### Columns
* `id` (UUID): Primary Key.
* `monthly_budget_id` (UUID): Reference to `monthly_budgets`.
* `category_id` (UUID): Reference to `expense_categories`.
* `allocated_amount` (NUMERIC): Allocated budget amount.

---

## 6. Table: `savings_goals`
Tracks target goals (e.g. Pink Dress, Headphones, Goa Trip) and current accumulated balances.

### Columns
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique ID |
| `user_id` | UUID | REFERENCES `profiles (id)` on delete cascade | Goal owner |
| `name` | TEXT | Max length 120 | Display name |
| `emoji` | TEXT | DEFAULT '🎯', max length 10 | Emoji representation |
| `color` | TEXT | DEFAULT '#F8C8DC', hex regex check | Hex color representation |
| `target_amount` | NUMERIC | > 0 | Target monetary amount |
| `saved_amount` | NUMERIC | DEFAULT 0, >= 0, check: <= target_amount * 1.5 | Current savings sum |
| `deadline` | DATE | Nullable | Goal target date |
| `status` | TEXT | DEFAULT 'active', check: `active`, `completed`, `archived` | Manual db status status |
| `completed_at` | TIMESTAMPTZ | Nullable | Timestamp of completion |
| `created_at` | TIMESTAMPTZ | DEFAULT now() | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | DEFAULT now() | Last update timestamp |
| `deleted_at` | TIMESTAMPTZ | Nullable | Soft-delete timestamp |

### Indexes
* `idx_savings_goals_user_status` (user_id, status) where `deleted_at is null`
* `idx_savings_goals_user_deadline` (user_id, deadline) where `deleted_at is null and status = 'active'`

### Triggers
* `savings_goals_set_updated_at`: Updates `updated_at` before updates.
* `savings_goals_check_completion`: Fires `before insert or update` to auto-set `status = 'completed'` when `saved_amount >= target_amount`.

### RLS Policies
* `savings_goals_select_own`: Select allowed if `user_id = auth.uid()` and not deleted.
* `savings_goals_insert_own`: Insert allowed if `user_id = auth.uid()`.
* `savings_goals_update_own`: Update allowed if `user_id = auth.uid()` and not deleted.
* `savings_goals_delete_own`: Delete allowed if `user_id = auth.uid()`.

---

## 7. Table: `goal_contributions`
Logs individual savings contribution entries deposited towards target goals.

### Columns
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PRIMARY KEY, DEFAULT gen_random_uuid() | Unique ID |
| `goal_id` | UUID | REFERENCES `savings_goals (id)` on delete cascade | Target goal |
| `user_id` | UUID | REFERENCES `profiles (id)` on delete cascade | Contribution owner |
| `amount` | NUMERIC | > 0 | Contribution amount |
| `note` | TEXT | DEFAULT '', max length 300 | Optional deposit note |
| `contributed_at` | TIMESTAMPTZ | DEFAULT now() | Contribution timestamp |
| `created_at` | TIMESTAMPTZ | DEFAULT now() | Log created timestamp |

### Indexes
* `idx_goal_contributions_goal` (goal_id, contributed_at DESC)
* `idx_goal_contributions_user` (user_id, contributed_at DESC)

### Triggers
* `goal_contributions_sync_saved`: Fires `after insert or update or delete` to automatically recompute and update `saved_amount` on `savings_goals`.

### RLS Policies
* `goal_contributions_select_own`: Select allowed if `user_id = auth.uid()`.
* `goal_contributions_insert_own`: Insert allowed if `user_id = auth.uid()` and corresponding savings goal belongs to `auth.uid()`.
* `goal_contributions_delete_own`: Delete allowed if `user_id = auth.uid()`.

---

## 8. Dashboard & Analytics Table Integration
The Dashboard Summary, Spending Analytics, and Monthly Report services execute integrated reads across:
* `profiles` (for default limits and notification preferences)
* `monthly_budgets` (for monthly caps and targets)
* `expenses` (filtered by dates, excluding soft deleted rows)
* `savings_goals` (to fetch target goals and statuses)
* `goal_contributions` (to determine monthly contributions)

## 9. Notifications Schema
Table `public.notifications` stores user alerts:
* Allowed types: `budget_alert`, `goal_reminder`, `monthly_report_ready`, `achievement`, `overspending_alert`, `daisy_tip` (updated in migration 013).
* Indexes optimize lookup for unread notifications: `idx_notifications_user_unread` (`user_id`, `created_at desc` where `is_read = false`).

## 10. Dynamic Calculations
Dynamic reports, health scores, financial personalities, and achievement locks are computed in-memory in the service layer, keeping the database light and simple.

## 11. Mascot & AI Chat Schema
The chatbot features are tracked across:
* `public.daisy_chat_sessions`: Group chat history sessions. Includes auto updated timestamp `last_message_at`.
* `public.daisy_chat_history`: Individual messages storing roles (`user` or `assistant`), contents, and metadata.
* `public.affordability_checks`: Logs for "Can I Afford This?" verdicts (`yes`, `maybe`, `no`) along with calculated remaining budgets and savings impacts.

## 12. Project Completion Summary
All 8 planned backend development phases of DaisyWallet have been successfully implemented, verified, documented, and compile clean. The architecture provides full capability to extend components or replace the rule-based mascot replies with a generative LLM endpoint.
