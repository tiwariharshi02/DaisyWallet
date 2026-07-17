# Walkthrough: Phase 3 - User Profile & Settings

This document details the implementation of Phase 3: User Profile & Settings in the DaisyWallet backend.

---

## 1. Files Created
* [`backend/src/types/profile.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/types/profile.ts): Defines the TypeScript data model structure for the User Profile and notification preferences.
* [`backend/src/validators/profile.validator.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/validators/profile.validator.ts): Contains Zod schemas for validating incoming profile update payloads.
* [`backend/src/services/profile.service.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/services/profile.service.ts): Handles profiles table reads and updates using the Supabase administrative client.
* [`backend/src/controllers/profile.controller.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/controllers/profile.controller.ts): Implements HTTP endpoint controllers for GET and PUT profile requests.
* [`backend/src/routes/profile.routes.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/routes/profile.routes.ts): Sets up the routing tree for user profiles.
* `docs/07_Phase_3_User_Profile.md` (This document)

## 2. Files Modified
* [`backend/src/routes/index.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/routes/index.ts): Registered the profile routes under the `/user/profile` route prefix.
* [`backend/src/database/migrations/001_foundation.sql`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/database/migrations/001_foundation.sql): Modified the database schema structure to support `onboarding_completed_at` (TIMESTAMPTZ) instead of a boolean value, and updated the default notification preferences keys.

---

## 3. API Endpoints
All profile routes require Bearer token authentication and are prefixed under `/api/v1/user/profile`.

| Method | Endpoint | Auth Required | Payload | Description |
| :--- | :--- | :---: | :---: | :--- |
| **GET** | `/api/v1/user/profile` | Yes | *None (Header token)* | Retrieves the authenticated user's profile |
| **PUT** | `/api/v1/user/profile` | Yes | JSON object | Updates allowed profile settings |

---

## 4. Profile Data Model
The backend returns the profile object in standard camelCase mapping format.

### UserProfile fields:
* `id` (string): The user's UUID (matches their Supabase Auth User ID).
* `fullName` (string): The user's full name.
* `email` (string, read-only): The user's email address.
* `avatarUrl` (string | null): Public URL to their uploaded avatar image.
* `currency` (string): 3-character ISO currency code (e.g. `INR`, `USD`).
* `monthlyBudget` (number): The monthly budget limit.
* `theme` (string): UI theme identifier name (e.g. `default`, `blossom`, `lavender`, `mint`, `sunset`).
* `onboardingCompletedAt` (string | null): ISO date timestamp representing when they completed mascot onboarding.
* `notificationPreferences` (object):
  * `budgetAlerts` (boolean)
  * `goalReminders` (boolean)
  * `monthlyReports` (boolean)
  * `achievements` (boolean)
  * `overspendingAlerts` (boolean)
* `createdAt` (string): Profile creation ISO date timestamp.
* `updatedAt` (string): Profile modification ISO date timestamp.

*Note: Calculated fields (Financial Score, Financial Personality, Remaining Budget, and Days Left) are NOT stored in the database. They will be calculated dynamically on return by services in future phases.*

---

## 5. Validation Rules (Zod Schemas)
Updates are validated against the following schema rules:
* `fullName`: String, trimmed, min 2 characters, max 100 characters. (Optional)
* `avatarUrl`: Valid URL pattern or nullable or empty string (which transforms to `null`). (Optional)
* `currency`: String, exactly 3 characters, alphabetical, automatically coerced to uppercase. (Optional)
* `monthlyBudget`: Positive number (>= 0). (Optional)
* `theme`: Enum string restricted to: `default`, `blossom`, `lavender`, `mint`, `sunset`. (Optional)
* `onboardingCompletedAt`: ISO date timestamp string, nullable. (Optional)
* `notificationPreferences`: Object containing boolean flags for `budgetAlerts`, `goalReminders`, `monthlyReports`, `achievements`, and `overspendingAlerts`. (Optional)

---

## 6. Authentication & Security Flow
1. The client sends requests with header `Authorization: Bearer <accessToken>`.
2. The `authenticate` middleware parses the token and queries Supabase.
3. If validated, `req.user` is mounted.
4. The profile service queries only the row matching `id = req.user.id`. This ensures users can only read or update their own profiles.
5. Administrative DB access is handled using the service role client (`supabaseAdmin`), bypassing RLS at the server level, while security constraints are enforced at the application level.

---

## 7. Sample Requests

### PUT `/api/v1/user/profile` (Update Name, Budget, and Preferences)
```json
{
  "fullName": "Harshi Sharma",
  "monthlyBudget": 20000,
  "currency": "inr",
  "theme": "blossom",
  "notificationPreferences": {
    "budgetAlerts": true,
    "goalReminders": false,
    "monthlyReports": true,
    "achievements": true,
    "overspendingAlerts": true
  }
}
```

---

## 8. Sample Responses

### GET Profile Success (200 OK)
```json
{
  "success": true,
  "message": "User profile retrieved successfully",
  "data": {
    "profile": {
      "id": "e0b1c2d3-4567-89ab-cdef-0123456789ab",
      "fullName": "Harshi Sharma",
      "email": "harshi.sharma@college.edu",
      "avatarUrl": null,
      "currency": "INR",
      "monthlyBudget": 20000,
      "theme": "blossom",
      "onboardingCompletedAt": null,
      "notificationPreferences": {
        "budgetAlerts": true,
        "goalReminders": false,
        "monthlyReports": true,
        "achievements": true,
        "overspendingAlerts": true
      },
      "createdAt": "2026-07-17T05:00:00.000Z",
      "updatedAt": "2026-07-17T05:10:00.000Z"
    }
  }
}
```

### PUT Profile Success (200 OK)
```json
{
  "success": true,
  "message": "User profile updated successfully",
  "data": {
    "profile": {
      "id": "e0b1c2d3-4567-89ab-cdef-0123456789ab",
      "fullName": "Harshi Sharma",
      "email": "harshi.sharma@college.edu",
      "avatarUrl": "https://example.com/avatar.png",
      "currency": "INR",
      "monthlyBudget": 20000,
      "theme": "blossom",
      "onboardingCompletedAt": "2026-07-17T05:30:00.000Z",
      "notificationPreferences": {
        "budgetAlerts": true,
        "goalReminders": false,
        "monthlyReports": true,
        "achievements": true,
        "overspendingAlerts": true
      },
      "createdAt": "2026-07-17T05:00:00.000Z",
      "updatedAt": "2026-07-17T05:35:00.000Z"
    }
  }
}
```

### Profile Update Failure - Validation Error (400 Bad Request)
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "monthlyBudget: Monthly budget must be a non-negative number",
    "theme: Theme must be one of: default, blossom, lavender, mint, sunset"
  ]
}
```

---

## 9. Testing Instructions
Test endpoints using Postman or Thunder Client:
1. **Login** to get an `accessToken`.
2. **Retrieve Profile**:
   * Method: `GET`
   * URL: `http://localhost:3001/api/v1/user/profile`
   * Headers: `Authorization: Bearer <accessToken>`
3. **Update Profile**:
   * Method: `PUT`
   * URL: `http://localhost:3001/api/v1/user/profile`
   * Headers: `Authorization: Bearer <accessToken>`
   * Body: JSON payload matching the sample.

---

## 10. Known Limitations
* **Email is Read-only**: The user's email cannot be updated through the profile endpoints because it is linked directly to Supabase Auth login credentials. Modifying emails requires Supabase Auth re-authentication flows.
* **RLS Bypassed in Node**: The node server accesses Postgres via the Supabase Service Role Key bypass mechanisms to read/write records for speed and validation control, but profile ownership constraints are strictly enforced at the application middleware level.
