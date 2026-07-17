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
Tracks target goals (e.g. Pink Dress, Headphones, Goa Trip).

### Columns
* `id` (UUID): Primary Key.
* `user_id` (UUID): Reference to `profiles`.
* `name` (TEXT): Goal name.
* `emoji` (TEXT): Icon emoji.
* `color` (TEXT): Color hex code.
* `target_amount` (NUMERIC): Target cost.
* `saved_amount` (NUMERIC): Currently saved balance.
* `deadline` (DATE): Target completion date.
* `status` (TEXT): `active`, `completed`, or `archived`.

### Triggers
* `savings_goals_check_completion`: Auto-completes goal status to `completed` when `saved_amount >= target_amount`.

---

## 7. Table: `goal_contributions`
Logs individual savings contributions towards a goal.

### Columns
* `id` (UUID): Primary Key.
* `goal_id` (UUID): Reference to `savings_goals`.
* `user_id` (UUID): Reference to `profiles`.
* `amount` (NUMERIC): Contribution value.
* `note` (TEXT): Optional comment.

### Triggers
* `goal_contributions_sync_saved`: Recomputes and updates `savings_goals.saved_amount` when contributions are created, updated, or deleted.

---

## 8. Planned Future Schema Modifications
The remaining tables (e.g., Monthly Reports, Notifications, Achievements, and Chat logs) will be detailed in later phases.
