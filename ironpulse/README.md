# IronPulse — Gym Management System

Multi-tenant gym management system built for Myanmar fitness businesses. Handles member registration, membership renewals, retail POS, daily check-in kiosk, expense tracking, and financial reporting — all scoped per gym with role-based staff access.

---

## Stack

| Layer | Technology |
|---|---|
| Backend | FastAPI + SQLAlchemy ORM |
| Database | SQLite |
| Frontend | React + Vite + Tailwind CSS |
| Auth | JWT (OAuth2 Password Flow) |

---

## Features

- **Member Management** — Register members with optional % or fixed-amount discounts, track paid / remaining balance, membership start & expiry dates
- **Membership Renewals** — Quick renew (30 days) or custom renew with configurable duration
- **Check-In Kiosk** — Card-reader ready input with always-on focus lock, real-time feedback (active / expiring / expired), daily history view
- **Retail POS** — Sell items, track sales, owner controls pricing, cashiers manage their own items
- **Expense Tracking** — Log expenses by category, monthly breakdown
- **Financial Dashboard** — Monthly revenue vs expense chart, profit/loss summary, member fee and retail revenue split
- **Transactions View** — Full income history with discount details for discounted registrations
- **Expiration Alerts** — Members expiring within 5 days highlighted, badge count on sidebar
- **Role System** — Admin (platform-wide) → Owner (gym-wide) → Cashier (operations)
- **Staff Management** — Owner creates cashier accounts, resets passwords; cashiers change their own password
- **Multi-Tenant** — All data scoped to `gym_id`; each gym is fully isolated
- **Licensing** — One-time activation keys with expiry date, managed by admin
- **Bilingual UI** — English / မြန်မာဘာသာ toggle

---

## Roles

| Role | Access |
|---|---|
| **Admin** | Platform control panel — manage all gyms and licenses |
| **Owner** | Full gym access — dashboard, members, retail, expenses, staff, settings |
| **Cashier** | Operations — members, renewals, retail, check-in, expirations, transactions |

---

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+

### 1. Backend

```bash
cd ironpulse

# Install dependencies
pip install -r requirements.txt

# Copy and configure environment
cp .env.example .env
# Edit .env — set JWT_SECRET and DB_PATH if needed

# Start the backend (creates DB and runs migrations automatically)
uvicorn backend.main:app --port 9000 --reload
```

### 2. Frontend

```bash
cd ironpulse/frontend

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Frontend runs at `http://localhost:5173`, backend at `http://localhost:9000`.

---

## Demo Reset

Wipe and reseed the database with realistic demo data for client presentations:

```bash
python reset_demo.py
```

After reset:

| Account | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| Owner | `owner` | `owner123` |

Demo includes 22 members across 3 months, retail sales, expenses, and 7 days of check-in history — giving a profitable revenue chart out of the box.

---

## Project Structure

```
ironpulse/
├── backend/
│   ├── main.py        # FastAPI app, routes, migrations
│   ├── models.py      # SQLAlchemy models
│   ├── schemas.py     # Pydantic schemas
│   └── crud.py        # Database operations
├── frontend/
│   └── src/
│       ├── App.jsx    # Main application (single-page)
│       └── AuthContext.jsx
├── reset_demo.py      # Demo data seeder
├── requirements.txt
└── .env.example
```

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `JWT_SECRET` | `iron-pulse-secret-key-2026` | JWT signing secret — change in production |
| `DB_PATH` | `ironpulse.db` | SQLite database file path |
