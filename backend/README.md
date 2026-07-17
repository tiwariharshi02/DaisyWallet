# DaisyWallet Backend

Production-ready REST API for the [DaisyWallet](../README.md) frontend. Built with Node.js, Express, TypeScript, and Supabase PostgreSQL.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Runtime | Node.js 20+ |
| Framework | Express.js |
| Language | TypeScript |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth + JWT verification |
| Validation | Zod |
| Security | Helmet, CORS, Rate Limiting |

## Project Structure

```
backend/
├── src/
│   ├── config/          # Environment & Supabase configuration
│   ├── controllers/     # HTTP request handlers
│   ├── database/        # Migrations & DB utilities
│   ├── middleware/      # Express middleware (auth, errors, rate limits)
│   ├── models/          # TypeScript types & DB models
│   ├── routes/          # API route definitions
│   ├── services/        # Business logic
│   ├── types/           # Shared TypeScript types
│   ├── utils/           # Helpers & custom errors
│   ├── validators/      # Zod validation schemas
│   ├── app.ts           # Express app setup
│   └── server.ts        # Server entry point
├── .env.example         # Environment variable template
├── package.json
├── tsconfig.json
└── README.md
```

## Getting Started

### 1. Install dependencies

```bash
cd backend
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your values:

| Variable | Description |
|----------|-------------|
| `PORT` | API server port (default: `3001`) |
| `NODE_ENV` | `development` \| `production` \| `test` |
| `CORS_ORIGIN` | Frontend URL (Vite default: `http://localhost:5173`) |
| `JWT_SECRET` | Reserved for future use (min 32 characters) |
| `JWT_EXPIRES_IN` | Token expiry (e.g. `7d`) |
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server only) |

### 3. Supabase setup

1. Create a project at [supabase.com](https://supabase.com)
2. Go to **Settings → API** and copy URL, anon key, and service role key into `.env`
3. (Optional) Run `src/database/migrations/001_profiles.sql` in the Supabase SQL Editor to prepare for Phase 3
4. For development, disable email confirmation: **Authentication → Providers → Email → Confirm email = off**

### 4. Run the development server

```bash
npm run dev
```

The API starts at `http://localhost:3001`.

### 5. Build for production

```bash
npm run build
npm start
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with hot reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled production build |
| `npm run typecheck` | Type-check without emitting files |

## API Endpoints

### Health

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | No | Health check |

### Authentication (Phase 2)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/signup` | No | Create account (email + password) |
| `POST` | `/api/auth/login` | No | Sign in and receive JWT |
| `POST` | `/api/auth/logout` | Yes | Invalidate all user sessions |
| `GET` | `/api/auth/me` | Yes | Get current authenticated user |

## Auth API Reference

### POST `/api/auth/signup`

**Body:**
```json
{
  "name": "Harshi Sharma",
  "email": "harshi@student.edu",
  "password": "SecurePass1"
}
```

**Password rules:** min 8 chars, 1 uppercase, 1 lowercase, 1 number.

**Success (201):**
```json
{
  "success": true,
  "data": {
    "user": { "id": "uuid", "email": "harshi@student.edu", "name": "Harshi Sharma" },
    "session": { "accessToken": "...", "refreshToken": "...", "expiresAt": 1234567890 }
  },
  "message": "Account created successfully"
}
```

### POST `/api/auth/login`

**Body:**
```json
{
  "email": "harshi@student.edu",
  "password": "SecurePass1"
}
```

**Success (200):** Same shape as signup response.

### POST `/api/auth/logout`

**Headers:** `Authorization: Bearer <accessToken>`

**Success (200):**
```json
{
  "success": true,
  "data": null,
  "message": "Logged out successfully"
}
```

### GET `/api/auth/me` (protected)

**Headers:** `Authorization: Bearer <accessToken>`

**Success (200):**
```json
{
  "success": true,
  "data": {
    "user": { "id": "uuid", "email": "harshi@student.edu", "name": "Harshi Sharma" }
  }
}
```

### Error format

```json
{
  "success": false,
  "error": {
    "message": "Invalid email or password",
    "code": "INVALID_CREDENTIALS"
  }
}
```

## Testing Phase 2

```bash
# Sign up
curl -X POST http://localhost:3001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Harshi Sharma","email":"harshi@student.edu","password":"SecurePass1"}'

# Login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"harshi@student.edu","password":"SecurePass1"}'

# Get current user (replace TOKEN)
curl http://localhost:3001/api/auth/me \
  -H "Authorization: Bearer TOKEN"

# Logout
curl -X POST http://localhost:3001/api/auth/logout \
  -H "Authorization: Bearer TOKEN"
```

## Planned Endpoints

| Phase | Endpoints |
|-------|-----------|
| 3 | `GET /user`, `PUT /user` |
| 4 | `GET/POST/PUT/DELETE /expenses` |
| 5 | Budget calculations |
| 6 | `GET/POST/PUT/DELETE /goals` |
| 7 | `GET /dashboard` |
| 8 | `GET /analytics` |
| 9 | `GET /report` |
| 10 | `GET /personality` |
| 11 | `GET/PUT /notifications` |
| 12 | `GET/POST /daisy/chat` |
| 13 | `POST /afford` |

## Development Phases

- [x] **Phase 1** — Backend setup
- [x] **Phase 2** — Authentication
- [ ] **Phase 3** — User APIs
- [ ] **Phase 4** — Expenses
- [ ] **Phase 5** — Budget
- [ ] **Phase 6** — Goals
- [ ] **Phase 7** — Dashboard
- [ ] **Phase 8** — Analytics
- [ ] **Phase 9** — Monthly Report
- [ ] **Phase 10** — Financial Personality
- [ ] **Phase 11** — Notifications
- [ ] **Phase 12** — Daisy AI
- [ ] **Phase 13** — Can I Afford This?

## Security Notes

- Never commit `.env` — it contains secrets.
- `SUPABASE_SERVICE_ROLE_KEY` bypasses Row Level Security — use only on the server.
- `SUPABASE_ANON_KEY` is used for sign-up/sign-in; service role verifies JWTs and handles logout.
- Protected routes require `Authorization: Bearer <supabase_access_token>`.
- Helmet, CORS, and rate limiting are enabled by default.
- Auth routes have a stricter rate limit (20 requests / 15 min).
