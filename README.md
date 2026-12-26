# FixMate — Smart Local Service Booking Platform

> **Find • Book • Get It Fixed** — *Because You Deserve Solutions!*

FixMate is a complete full-stack web application built with **React + Vite + TypeScript + Tailwind CSS**, **Node.js + Express**, and **Prisma ORM** (zero-config SQLite for local dev, plus a ready-to-use PostgreSQL production schema).

---

## Brand Palette & Typography

- Background: `#0D0D0D`
- Primary Orange: `#FF6B00`
- Card Surface: `#1A1A1A`
- Border: `#333333`
- Muted Grey: `#64748B`
- Typography: **Montserrat** (display/logo) + **Inter** (body)

---

## Features Implemented

### Customer Website
- **Splash / Landing Page**: Custom FixMate logo (house + wrench + orange swoosh), animated hero illustration, popular service categories preview, Why Choose FixMate, customer testimonials from DB, and footer links (About, Contact, Terms, Privacy).
- **Auth**: Customer signup, login (with password visibility toggle & demo quick-fill pills), forgot/reset password flow, bcrypt hashing, HTTP-only JWT cookie + Bearer token support.
- **Customer Home Dashboard**: Personalized greeting, manual Tamil Nadu location selector (default: **Karur**; 16+ cities statewide, no GPS required), search bar, promo banners, browse categories, recently viewed services, and popular demo technicians.
- **10 Service Categories**: Plumbing, Electrical, AC Repair, Carpentry, Painting, Cleaning, Appliance Repair, RO / Water Purifier Service, Pest Control, Other Home Services — each with real services, base prices, and available technician counts.
- **Technicians Listing & Detail**: Search, filter (city, category, max price, rating, availability), sort, full profile, schedule, reviews, and live time-slot availability check.
- **Complete Booking Workflow**: Service selector → chosen technician or Auto-Assign → saved/manual address → date & time slot → problem description → optional photo upload (validated on server) → promo codes (`FIRST100`, `FIXMATE10`) → server-calculated estimate → unique `FM-YYYYMMDD-XXXX` booking ID.
- **Payment Checkout**: Working **Cash on Service** demo option + **Online Payment (Test Mode)** architecture with transparent disclaimers. Never claims real payments succeeded without gateway confirmation.
- **Booking Management**: Upcoming / Completed / Cancelled tabs, 6-stage visual timeline tracker, activity log, cancellation modal (for eligible statuses), and post-completion star rating & review submission.
- **Customer Profile**: Edit details, manage saved addresses (add/delete), notification toggles, password change, logout.

### Technician Portal (`/technician/login`, `/technician/register`, `/technician/dashboard`)
- Dedicated onboarding registration with categories, Tamil Nadu cities, pricing, experience, and bio.
- **Pending Approval Gate**: New accounts remain `PENDING` and hidden from customer search until approved by an Admin.
- Incoming booking requests (accept / reject), status transitions (`On The Way` → `Service Started` → `Completed`), completed jobs & earnings overview, customer reviews, profile editing, weekly availability schedule, avatar & ID/certificate document upload.

### Admin Dashboard (`/admin`) — Strictly Role-Protected
- Overview KPIs & analytics (customers, technicians, pending approvals, bookings, completed/cancelled, revenue, category breakdown, city breakdown).
- Approve or reject technician applications.
- Manage bookings & update statuses.
- Activate / deactivate customer accounts.
- Add & manage service categories.
- Moderate review visibility (auto-recomputes technician average rating).
- Manage platform settings (visit charge, GST %, promo banner, support info) & view Contact page submissions.

---

## Project Structure

```
FIXMATE/
├── package.json              # Single-command dev/build/setup scripts
├── .env.example              # Environment variable template
├── API_DOCS.md               # REST API endpoint reference
├── server/
│   ├── prisma/
│   │   ├── schema.prisma             # Active SQLite schema (local dev)
│   │   ├── schema.postgresql.prisma  # Production PostgreSQL schema
│   │   ├── migrations/               # Baseline Prisma migration SQL
│   │   └── seed.ts                   # Idempotent seed data
│   ├── uploads/              # Validated user/technician file uploads
│   └── src/
│       ├── index.ts          # Server bootstrap
│       ├── app.ts            # Express app (helmet, cors, rate limits, routes)
│       ├── config.ts         # Env, roles, TN cities, booking statuses
│       ├── middleware/       # Auth, role guards, error handler, multer upload
│       ├── utils/            # Password hashing, JWT, Zod validation, booking IDs
│       └── routes/           # REST API route modules
└── client/
    ├── public/assets/        # Copied brand assets
    └── src/
        ├── context/          # Auth, Location (TN cities), Toast
        ├── components/       # Logo, Navbar, BottomNav, Footer, Modals, Badges
        └── pages/            # All customer, technician, admin & info pages
```

---

## Quick Start (Local Development)

```bash
# 1. Install dependencies, generate Prisma Client, push schema & seed DB
npm run setup

# 2. Start BOTH backend (port 4000) and frontend (port 5173) together
npm run dev
```

Open **http://localhost:5173** in your browser.
Backend API runs at **http://localhost:4000/api** (health check: `http://localhost:4000/api/health`).

### Individual Commands
- `npm run dev:server` — Start Express API (`tsx watch`)
- `npm run dev:client` — Start Vite dev server
- `npm run build` — Compile backend TypeScript & build frontend bundle
- `npm run start` — Serve built API (and frontend `dist` if built)
- `npm run db:push` — Sync Prisma schema to SQLite DB
- `npm run db:seed` — Re-run idempotent seed script

---

## Demo Accounts

| Role | Email | Password | Notes |
|---|---|---|---|
| **Customer** | `customer@fixmate.in` | `Customer@123` | Priya Dharshini (Karur) with saved addresses & sample bookings |
| **Technician (Approved)** | `tech.karthik@demo.fixmate.in` | `Tech@123` | Karthik Raj (Demo) — active & pending job requests |
| **Technician (Pending)** | `tech.deepak@demo.fixmate.in` | `Tech@123` | Deepak Selvam (Demo) — test Admin Approval flow |
| **Admin** | `admin@fixmate.in` | `Admin@123` | Full access to `/admin` console |

> **Demo Mode Disclosure:** All seeded technicians are clearly marked `Demo`. No real-world dispatch, SMS/email delivery, or real financial charges occur in local demo mode. Forgot-password displays a demo recovery token directly because SMTP is not configured.

---

## Switching from SQLite (Local Dev) to PostgreSQL (Production)

Because PostgreSQL is not installed on every local development machine, FixMate defaults to Prisma + SQLite (`server/prisma/dev.db`) so it runs immediately with zero external setup. To switch to PostgreSQL:

1. Start a PostgreSQL database and copy your connection string.
2. Update `server/.env`:
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/fixmate?schema=public"
   ```
3. Run:
   ```bash
   cd server
   cp prisma/schema.postgresql.prisma prisma/schema.prisma
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```
4. All application code, routes, and frontend queries remain identical.

---

## Enabling Test-Mode Razorpay Keys

By default `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `server/.env` are empty, keeping payments in clearly labelled demo simulation mode. To configure test-mode gateway credentials, populate them in `server/.env` (never in frontend code) and restart the server.

