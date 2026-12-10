# Employee Management System (EMS Pro)

A full-stack, role-based Employee & Task Management System built with **React, Vite, Tailwind CSS, Node.js, Express, and MongoDB Atlas**.

---

## Architecture & Project Structure

```text
Employee-Management-System/
├── client/                      # React + Vite + Tailwind CSS v4 frontend
│       ├── src/
│       │   ├── components/      # Reusable UI, Auth, Dashboard, and Task components
│       │   ├── context/         # AuthProvider (API session) & ToastProvider
│       │   ├── hooks/           # useAuth, useToast
│       │   ├── pages/           # Admin & Employee pages + Profile
│       │   ├── routes/          # ProtectedRoute (RBAC)
│       │   ├── services/        # Axios API client & domain services
│       │   ├── test/            # Vitest + React Testing Library suite
│       │   └── utils/           # Date formatters
│       ├── .env.example
│       └── package.json
├── server/                      # Node.js + Express + Mongoose REST API
│   ├── src/
│   │   ├── config/              # Environment & MongoDB connection config
│   │   ├── controllers/         # Auth, Employee, Task, Dashboard controllers
│   │   ├── middleware/          # Auth, RBAC, CSRF, Zod validation, Error handling
│   │   ├── models/              # User & Task Mongoose schemas with indexes
│   │   ├── routes/              # REST API routes
│   │   ├── scripts/             # seedAdmin.js & seedDev.js
│   │   ├── services/            # Employee ID generator & aggregation stats
│   │   ├── utils/               # ApiError & asyncHandler
│   │   ├── validators/          # Zod request validation schemas
│   │   ├── app.js               # Express app factory
│   │   └── server.js            # HTTP entrypoint
│   ├── tests/                   # Vitest + Supertest + mongodb-memory-server tests
│   ├── .env.example
│   └── package.json
├── render.yaml                  # Render Blueprint (Web Service + Static Site)
└── README.md
```

---

## Security Design

- **JWT Bearer Token Authentication (Cross-Origin Ready)**: `POST /api/auth/login` returns a signed JWT (`token`) along with the sanitized `user` object (and also sets an `HttpOnly` fallback cookie for backward compatibility). The React client stores the token in `sessionStorage` (`ems_token`)—never storing passwords—and attaches `Authorization: Bearer <token>` on all API requests via a centralized Axios request interceptor. This avoids third-party cookie blocking across separate Render subdomains (`*.onrender.com`). Note: `sessionStorage` clears automatically when the browser tab closes, though unlike `HttpOnly` cookies it remains readable by same-origin scripts if an XSS vulnerability exists, so strict CSP/Helmet headers and output escaping are maintained.
- **CSRF Protection**: State-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) using cookie authentication require either the `X-Requested-With: XMLHttpRequest` header (sent by Axios and subject to CORS preflight) or a matching allowed `Origin`.
- **Password Security**: Passwords are hashed using `bcryptjs` (salt rounds: 12). `password` has `select: false` and is stripped from all JSON responses.
- **Backend RBAC**: Every protected route verifies the JWT via `authenticate` and enforces roles via `authorizeRoles`. Employees are strictly scoped to their own `assignedTo` tasks.
- **Hardening**: `helmet` security headers, strict `cors` allowlist via `FRONTEND_URL`, `express-rate-limit` on `/api/auth/login`, JSON body limit (`100kb`), and centralized error handling.

---

## Database Schema

### `User` Collection
| Field | Type | Notes |
| --- | --- | --- |
| `name` | String | Required, 2–100 chars |
| `email` | String | Required, unique, lowercase |
| `password` | String | Required, hashed (`select: false`) |
| `role` | String | `"admin"` or `"employee"` |
| `employeeId` | String | Auto-generated (`EMP-0001`), unique sparse index |
| `department` | String | Department name |
| `designation` | String | Job title |
| `phone` | String | Optional |
| `profileImage` | String | Optional |
| `isActive` | Boolean | Account activation status (default `true`) |
| `createdAt`, `updatedAt` | Date | Managed by Mongoose `timestamps` |

### `Task` Collection
| Field | Type | Notes |
| --- | --- | --- |
| `title` | String | Required, 2–150 chars |
| `description` | String | Required, 5–2000 chars |
| `category` | String | Required |
| `assignedTo` | ObjectId (`User`) | Indexed |
| `createdBy` | ObjectId (`User`) | Admin creator |
| `taskDate` | Date | Assignment date |
| `dueDate` | Date | Due date (validated `>= taskDate`) |
| `status` | String | `"new" \| "active" \| "completed" \| "failed"` |
| `priority` | String | `"low" \| "medium" \| "high"` |
| `failureReason` | String | Required when transitioning to `"failed"` |
| `completedAt` | Date | Set when transitioning to `"completed"` |
| `createdAt`, `updatedAt` | Date | Managed by Mongoose `timestamps` |

> Task statistics are always computed dynamically via MongoDB aggregation on `Task` — no redundant counters are stored on `User`.

---

## API Endpoints

### Health
- `GET /api/health` — Returns service availability and MongoDB connection state (`connected`/`disconnected`) without exposing secrets.

### Authentication (`/api/auth`)
- `POST /api/auth/login` — Authenticate and return signed JWT `token` + sanitized `user` (rate-limited; also sets fallback cookie).
- `POST /api/auth/logout` — Clear authentication cookie.
- `GET /api/auth/me` — Get current authenticated user.
- `POST /api/auth/change-password` — Change current user's password.
- `PATCH /api/auth/profile` — Update permitted profile fields (`name`, `phone`).

### Employees (`/api/employees` — Admin Only)
- `GET /api/employees` — Paginated list with `search`, `status` (`all|active|inactive`), and derived task counts.
- `GET /api/employees/:id` — Employee details + task statistics + recent task history.
- `POST /api/employees` — Create employee with auto-generated `employeeId`.
- `PUT /api/employees/:id` — Edit employee profile.
- `PATCH /api/employees/:id/status` — Activate or deactivate account.
- `PATCH /api/employees/:id/reset-password` — Admin password reset.
- `DELETE /api/employees/:id` — Safely delete employee (returns `409 Conflict` if task history exists; use deactivation instead).

### Tasks (`/api/tasks`)
- `GET /api/tasks` — Admin sees all tasks with filters (`assignedTo`, `status`, `category`, `priority`, `dueDateFrom`, `dueDateTo`, `search`, `page`, `limit`). Employees only see their own tasks.
- `GET /api/tasks/:id` — Admin or assigned employee only.
- `POST /api/tasks` — Create and assign task (Admin only).
- `PUT /api/tasks/:id` — Edit task details (Admin only).
- `PATCH /api/tasks/:id/status` — Enforce valid transitions: `new -> active`, `active -> completed`, `active -> failed` (with `failureReason`).
- `DELETE /api/tasks/:id` — Delete task (Admin only).

### Dashboard (`/api/dashboard`)
- `GET /api/dashboard/admin` — Summary metrics, status/priority distributions, recent tasks, and per-employee performance (Admin only).
- `GET /api/dashboard/employee` — Authenticated employee's task summary, priority breakdown, and recent tasks.

---

## Local Setup Instructions

### 1. Prerequisites
- Node.js 20+ and npm
- A MongoDB Atlas cluster (or local MongoDB instance)

### 2. Configure & Start Backend
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MONGODB_URI, JWT_SECRET (32+ chars), FRONTEND_URL, ADMIN_EMAIL, ADMIN_PASSWORD
```

Seed the initial admin user (reads `ADMIN_EMAIL` & `ADMIN_PASSWORD` from `.env`; never overwrites an existing admin):
```bash
npm run seed:admin
```

*(Optional, development only)* Seed sample employees and tasks (refuses to run when `NODE_ENV=production`):
```bash
npm run seed:dev
```

Start the backend server:
```bash
npm run dev
```

### 3. Configure & Start Frontend
```bash
cd client
npm install
cp .env.example .env
# Leave VITE_API_URL empty in local dev to use Vite's /api proxy to http://localhost:5000
npm run dev
```

---

## Running Automated Tests, Lint & Build

**Backend tests** (uses `mongodb-memory-server`, no external DB needed):
```bash
cd server
npm test
```

**Frontend tests, ESLint, and production build**:
```bash
cd client
npm test
npm run lint
npm run build
```

---

## MongoDB Atlas Setup

1. Create a free M0 cluster in [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Under **Database Access**, create a dedicated database user with **Read and write to any database** (or scoped to `employee_management`) and a strong generated password.
3. Under **Network Access**, allow access from your local development IP during setup and add your Render outbound IPs (or `0.0.0.0/0` only if dynamic outbound IPs are required by your Render tier, paired with a strong database password and TLS).
4. Copy the connection string (`mongodb+srv://...`) into `MONGODB_URI`.

---

## Render Deployment Guide

### 1. Deploy Backend (Render Web Service)
1. Push your repository to GitHub.
2. In Render Dashboard, click **New + -> Web Service** and connect your GitHub repository.
3. Configure:
   - **Root Directory**: `server`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
4. Add Environment Variables:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your MongoDB Atlas connection string>`
   - `JWT_SECRET=<random 64-character secret>`
   - `JWT_EXPIRES_IN=7d`
   - `FRONTEND_URL=https://<your-frontend-service>.onrender.com`
   - `ADMIN_EMAIL=<initial-admin-email>`
   - `ADMIN_PASSWORD=<strong-initial-admin-password>`
   - `ADMIN_NAME=System Admin`
5. Deploy the service. Once live, open the Render **Shell** tab (or run locally pointing to the production `MONGODB_URI` temporarily) and execute:
   ```bash
   npm run seed:admin
   ```
   Verify `GET https://<your-backend-service>.onrender.com/api/health` returns `200 OK` with `"database": "connected"`.

### 2. Deploy Frontend (Render Static Site)
1. Click **New + -> Static Site** and select the same GitHub repository.
2. Configure:
   - **Root Directory**: `client`
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
3. Add Environment Variable:
   - `VITE_API_URL=https://<your-backend-service>.onrender.com/api`
4. Under **Redirects/Rewrites**, add a rewrite rule so React Router paths work on refresh:
   - **Source**: `/*`
   - **Destination**: `/index.html`
   - **Action**: `Rewrite`
5. Deploy and verify `FRONTEND_URL` on the backend matches the exact deployed Static Site URL (without a trailing slash).

### Demo Credentials Procedure (Safe Production Practice)
- **Never commit real credentials or `.env` files.**
- For a public portfolio demo, create a dedicated non-privileged demo employee account via the Admin Dashboard (`Add Employee`) with a rotating demo password, or run `npm run seed:dev` only against a separate non-production staging database.
- Keep your production Admin credentials stored securely in a password manager and Render environment variables only during initial seeding.
