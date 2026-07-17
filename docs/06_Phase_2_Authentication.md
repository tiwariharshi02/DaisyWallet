# Walkthrough: Phase 2 - Authentication

This document details the implementation of the authentication module in the DaisyWallet backend project.

---

## 1. Files Created
*(No new source code files were created because the modular clean architecture structures were set up as skeletons in Phase 1 and completed here. Documentation artifacts and checklists were generated to track progress.)*
* `docs/06_Phase_2_Authentication.md` (This document)
* `docs/NEXT_STEPS.md` (Handoff guide for the next phase)

## 2. Files Modified
* [`backend/src/types/auth.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/types/auth.ts): Added `createdAt` timestamp to the `AuthUser` interface.
* [`backend/src/services/auth.service.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/services/auth.service.ts): Mapped Supabase `created_at` timestamp metadata to the output `createdAt` field in the user profile model.
* [`backend/src/controllers/auth.controller.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/controllers/auth.controller.ts): Standardized client response formatting to include standard success messages for the `/me` routing check.
* [`backend/src/middleware/errorHandler.ts`](file:///c:/Users/yoga/OneDrive/Documents/DaisyWallet/backend/src/middleware/errorHandler.ts): Rewrote the global error interceptor to return clean, standardized error objects matching the format `{ success: false, message: "...", errors: [...] }`.

## 3. Folder Structure
The DaisyWallet backend folder structure remains modular and clean:
```
backend/
    src/
        config/         # Configuration scripts (Supabase client init, environment parsing)
        controllers/    # HTTP Controllers (e.g. auth.controller.ts)
        database/       # Schema definitions, migrations, seeders
        middleware/     # Express route filters (auth, rate limits, validators, error handlers)
        models/         # Core schemas or data structure definitions
        routes/         # App route trees (e.g. index.ts, auth.routes.ts, health.routes.ts)
        services/       # Pure business services (e.g. auth.service.ts interacting with Supabase)
        types/          # Type declarations (custom interfaces and declarations merging)
        utils/          # General helpers (custom errors, promise handlers)
        validators/     # Request validator schemas (e.g. auth.validator.ts)
        app.ts          # Main Express app initialization
        server.ts       # Server entry point
    package.json
    tsconfig.json
```

## 4. Authentication Flow Diagram
```
+-------------------------------------------------------+
|                       Client                          |
+-------------------------------------------------------+
   | (1) POST /signup        | (2) POST /login (Creds)
   v                         v
+-------------------------------------------------------+
|                 DaisyWallet Backend                   |
+-------------------------------------------------------+
   |                         |
   | Forward to              | Forward to 
   v                         v
+-------------------------------------------------------+
|                    Supabase Auth                      |
+-------------------------------------------------------+
   |                         |
   | (User Created)          | (Credentials Authenticated)
   v                         v
+-----------------------------------+
|  DB Trigger: profiles insertion   | (Generates session JWT + Refresh token)
+-----------------------------------+
   |                                 |
   +---------------<-----------------+
                   |
                   v (Returns tokens + User data)
+-------------------------------------------------------+
|                    Client Storage                     |
|  Stores JWT & Refresh token                           |
+-------------------------------------------------------+
```

## 5. Request Lifecycle
```
[Client Request]
       |
       v (Headers: Authorization: Bearer <token>)
[globalRateLimiter] (Global API Rate Limiter - 100 reqs/15m)
       |
       v
[authRateLimiter] (Stricter Limiter for login/signup - 20 reqs/15m)
       |
       v
[validate(schema)] (Zod input validations for fields and values)
       |
       v
[authenticate] (Extracts & decodes JWT against Supabase, mounts req.user)
       |
       v
[authController] (Invokes authService to perform database/session work)
       |
       v
[Success JSON Response] OR [errorHandler] (Encapsulates any operational errors)
```

## 6. JWT/Supabase Flow
1. The frontend authenticates directly or via backend proxy and obtains a Supabase session JWT.
2. The frontend attaches this session JWT to headers: `Authorization: Bearer <JWT_ACCESS_TOKEN>`.
3. The backend `authenticate` middleware intercepts the request, reads the Bearer token, and queries `supabaseAdmin.auth.getUser(token)`.
4. If valid, the user identity object is attached to `req.user` and access token is attached to `req.accessToken`. Otherwise, a 401 Unauthorized response is returned.

## 7. API Endpoints
All authentication routes are prefixed under `/api/v1/auth/`.

| Method | Endpoint | Auth Required | Payload | Description |
| :--- | :--- | :---: | :---: | :--- |
| **POST** | `/signup` | No | `{ name, email, password }` | Registers a new account and creates a profile |
| **POST** | `/login` | No | `{ email, password }` | Authenticates credentials and returns session tokens |
| **POST** | `/logout` | Yes | *None (Header token)* | Terminates the active session and invalidates the token |
| **GET** | `/me` | Yes | *None (Header token)* | Retrieves current user profile details & creation timestamp |

## 8. Validation Rules (Zod Schemas)
* **Name**: Required, 2–100 characters.
* **Email**: Required, valid email format, max 255 characters.
* **Password**: Required, 8–72 characters, must contain at least 1 uppercase letter, 1 lowercase letter, and 1 number.

## 9. Error Responses (Standardized Format)
All failures return an HTTP error status code with the following JSON schema:
```json
{
  "success": false,
  "message": "Human readable summary of the error",
  "errors": [
    "Detail string 1",
    "Detail string 2"
  ]
}
```

*Example: Validation Failure (400 Bad Request)*
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    "email: Invalid email address",
    "password: Password must contain at least one uppercase letter"
  ]
}
```

*Example: Duplicate Signup (409 Conflict)*
```json
{
  "success": false,
  "message": "An account with this email already exists",
  "errors": [
    "An account with this email already exists"
  ]
}
```

## 10. How to Run
1. Navigate to the `backend/` directory.
2. Create your `.env` configuration mapping.
3. Start the dev server:
   ```bash
   npm run dev
   ```

## 11. How to Test using Postman or Thunder Client
Configure your testing tool with:
1. **Base URL**: `http://localhost:3001`
2. **Signup Request**:
   * Method: `POST`
   * URL: `{{BaseURL}}/api/v1/auth/signup`
   * Body: JSON
3. **Login Request**:
   * Method: `POST`
   * URL: `{{BaseURL}}/api/v1/auth/login`
   * Body: JSON
4. **Current User Request**:
   * Method: `GET`
   * URL: `{{BaseURL}}/api/v1/auth/me`
   * Header: `Authorization: Bearer <accessToken_returned_during_login>`
5. **Logout Request**:
   * Method: `POST`
   * URL: `{{BaseURL}}/api/v1/auth/logout`
   * Header: `Authorization: Bearer <accessToken>`

---

## 12. Sample Requests

### Signup (POST `/api/v1/auth/signup`)
```json
{
  "name": "Harshi Sharma",
  "email": "harshi.sharma@college.edu",
  "password": "Password123"
}
```

### Login (POST `/api/v1/auth/login`)
```json
{
  "email": "harshi.sharma@college.edu",
  "password": "Password123"
}
```

---

## 13. Sample Responses

### Signup Success (201 Created)
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user": {
      "id": "e0b1c2d3-4567-89ab-cdef-0123456789ab",
      "email": "harshi.sharma@college.edu",
      "name": "Harshi Sharma",
      "createdAt": "2026-07-17T05:00:00.000Z"
    },
    "session": {
      "accessToken": "ey...",
      "refreshToken": "ref...",
      "expiresAt": 1789643200
    }
  }
}
```

### Login Success (200 OK)
```json
{
  "success": true,
  "message": "Logged in successfully",
  "data": {
    "user": {
      "id": "e0b1c2d3-4567-89ab-cdef-0123456789ab",
      "email": "harshi.sharma@college.edu",
      "name": "Harshi Sharma",
      "createdAt": "2026-07-17T05:00:00.000Z"
    },
    "session": {
      "accessToken": "ey...",
      "refreshToken": "ref...",
      "expiresAt": 1789643200
    }
  }
}
```

### Get Current User Success (200 OK)
```json
{
  "success": true,
  "message": "Current user retrieved successfully",
  "data": {
    "user": {
      "id": "e0b1c2d3-4567-89ab-cdef-0123456789ab",
      "email": "harshi.sharma@college.edu",
      "name": "Harshi Sharma",
      "createdAt": "2026-07-17T05:00:00.000Z"
    }
  }
}
```

### Logout Success (200 OK)
```json
{
  "success": true,
  "message": "Logged out successfully",
  "data": null
}
```

---

## 14. Known Limitations
* **Local Password Hashing**: Hashing is managed natively by Supabase Auth service when registering or authenticating credentials. Thus, local `bcrypt` is not used in the authentication pipelines but remains available in the packages.
* **JWT Expiry**: Expired JWT tokens require the client frontend to issue standard refresh requests to refresh the session token credentials.

---

## 15. Next Recommended Phase
* **Phase 3: Expenses Management**. This involves implementing versioned endpoints for creating, retrieving, updating, and deleting transactions under `/api/v1/expenses` and linking them directly to profiles.
