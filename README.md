# Encore — Event Ticket Booking System

Full-stack Event Ticket Booking application built with a **Node.js + TypeScript + Express + MongoDB** REST API backend and a **React + TypeScript + Vite + Tailwind CSS v4** frontend.

---

## Tech Stack

- **Backend:** Node.js, Express 5, TypeScript, Mongoose (MongoDB), Zod, JWT (`jsonwebtoken`), `bcryptjs`, Swagger (`swagger-jsdoc`, `swagger-ui-express`), Jest + Supertest + `mongodb-memory-server`
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), React Router DOM, Axios, Lucide React

---

## Project Structure

```text
event-ticket-booking/
├── AGENTS.md              # AI session archiving rules
├── prompts/               # Exported AI conversation transcripts
├── backend/               # Express + TypeScript REST API
│   ├── src/
│   │   ├── config/        # MongoDB connection & Swagger setup
│   │   ├── controllers/   # Request handlers
│   │   ├── docs/          # OpenAPI path & schema definitions
│   │   ├── middlewares/   # JWT auth, role checks, Zod validation, error handling
│   │   ├── models/        # User, Event, Booking Mongoose models
│   │   ├── routes/        # Express route modules
│   │   ├── scripts/       # Admin seed CLI script (seed-admin.ts)
│   │   ├── services/      # Business logic
│   │   ├── utils/         # AppError helper
│   │   ├── validators/    # Zod schemas
│   │   ├── app.ts         # Express app setup
│   │   └── server.ts      # Server entry point (default port 5000)
│   ├── tests/             # Jest + Supertest integration tests
│   ├── .env.example       # Backend environment variable template
│   └── package.json
└── frontend/              # React + Vite + Tailwind CSS v4 client
    ├── src/
    │   ├── api/           # Axios instance + auth, events, bookings, health API modules
    │   ├── components/    # Layout, common UI, auth, events, bookings, admin components
    │   ├── context/       # AuthContext provider
    │   ├── hooks/         # useAuth hook
    │   ├── pages/         # EventsPage, LoginPage, RegisterPage, MyBookingsPage, AdminPage
    │   ├── routes/        # AppRoutes router configuration
    │   ├── types/         # TypeScript interfaces matching backend contracts
    │   └── utils/         # Validation and date/price formatters
    ├── .env.example       # Frontend environment variable template
    └── package.json
```

---

## Prerequisites

- **Node.js** (v20+ recommended) and **npm**
- **MongoDB** running locally (e.g., `mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

---

## 1. Environment Setup

### Backend (`backend/.env`)

Create `backend/.env` from `backend/.env.example`:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` with your local values:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/event-ticket-booking
ADMIN_NAME=Admin User
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your-strong-admin-password

# Optional (defaults shown)
PORT=5000
JWT_SECRET=your-secret-key
```

> **Notes:**
> - `PORT` defaults to `5000` in development if omitted.
> - `JWT_SECRET` defaults to `"dev-jwt-secret"` in non-production environments, and **must** be set when `NODE_ENV=production`.
> - Never commit `.env` files to Git (`.gitignore` excludes `.env` and `.env.*` while keeping `!.env.example`).

### Frontend (`frontend/.env`)

Create `frontend/.env` from `frontend/.env.example`:

```bash
cp frontend/.env.example frontend/.env
```

`frontend/.env.example` configures:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

> If `frontend/.env` is omitted, the Axios client in `frontend/src/api/axios.ts` falls back to `http://localhost:5000/api`.

---

## 2. Install Dependencies

Run in separate terminals (or sequentially from the repo root):

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

---

## 3. Seed the Admin User (Optional, Recommended)

Public user registration (`POST /api/auth/register`) always creates accounts with role `"user"`. To create an `"admin"` account for managing events in `/admin`:

1. Make sure MongoDB is running and `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` are set in `backend/.env`.
2. Run the idempotent admin seeder:

```bash
cd backend
npm run seed:admin
```

- Running `npm run seed:admin` multiple times is safe — it skips creation if an account with `ADMIN_EMAIL` already exists and never overwrites an existing user's role or password.

---

## 4. Run the Project (Development)

Start the **backend** and **frontend** in two separate terminals:

**Terminal 1 — Backend (`http://localhost:5000`):**

```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend (`http://localhost:5173`):**

```bash
cd frontend
npm run dev
```

Once both servers are running:
- **Frontend App:** http://localhost:5173
- **Backend API Base:** http://localhost:5000/api
- **Swagger / OpenAPI Docs:** http://localhost:5000/api-docs

---

## 5. Available Scripts

### Backend (`backend/package.json`)

| Command | Description |
|---|---|
| `npm run dev` | Start Express backend in watch mode with `tsx watch src/server.ts` |
| `npm run build` | Compile TypeScript to `backend/dist/` (`tsc`) |
| `npm start` | Run compiled production server (`node dist/server.js`) |
| `npm test` | Run Jest + Supertest suite with `mongodb-memory-server` |
| `npm run seed:admin` | Idempotently create the admin user from `backend/.env` |
| `npx tsc --noEmit` | Run TypeScript typechecking without emitting files |

### Frontend (`frontend/package.json`)

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server with HMR (`http://localhost:5173`) |
| `npm run build` | Run TypeScript project build and Vite production bundle (`tsc -b && vite build`) |
| `npm run lint` | Run ESLint across all `.ts` and `.tsx` files |
| `npm run preview` | Preview the built production `dist/` bundle locally |

---

## 6. Production Build Check

```bash
# Backend build & tests
cd backend
npm test
npm run build
npm start

# Frontend typecheck, lint & production build
cd ../frontend
npm run lint
npm run build
```

---

## 7. Application Routes & Backend APIs

### Frontend Routes

| Route | Access | Description |
|---|---|---|
| `/` | Public | Discover upcoming events, search/filter, and book tickets (sign-in required to confirm booking) |
| `/login` | Public (guests) | Sign in with email and password |
| `/register` | Public (guests) | Register a new `"user"` account |
| `/my-bookings` | Authenticated users | View digital ticket passes, filter confirmed/cancelled bookings, cancel eligible bookings, and book upcoming events |
| `/admin` | Admin only (`role: "admin"`) | Create events, edit event details, add seats, and delete events without confirmed bookings |

### Backend REST Endpoints (`/api`)

- **Health:** `GET /api/health` (plus root `GET /` and Swagger UI at `/api-docs`)
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`
- **Events:**
  - `GET /api/events` &mdash; list upcoming events
  - `GET /api/events/search` &mdash; filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice`
  - `POST /api/events` &mdash; create event (admin)
  - `PUT /api/events/:id` &mdash; update event (admin)
  - `DELETE /api/events/:id` &mdash; delete event without confirmed bookings (admin)
  - `POST /api/events/:id/add-seats` &mdash; increase total and available seats (admin)
  - `POST /api/events/:id/book` &mdash; book tickets atomically (authenticated)
- **Bookings:**
  - `GET /api/bookings/me` &mdash; get logged-in user's bookings (authenticated)
  - `POST /api/bookings/:id/cancel` &mdash; cancel confirmed booking and restore seats (authenticated owner)
