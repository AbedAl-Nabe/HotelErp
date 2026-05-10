# 🏨 Hotel ERP System

A **full-stack Hotel ERP web application** for managing rooms, guests, reservations, services, charges, payments, users, and audit logs — built with a **React + Vite + Tailwind** frontend and a **Node.js / Express + MySQL** backend, fully separated under a single mono-repo.

Designed for hotels and front-desk teams that want to digitize daily operations behind a clean dashboard with role-based access control, JWT auth, and full activity logging.

---

## 📌 Overview

Hotel ERP centralizes the operational side of running a hotel:

- Track every room (status, availability, type, rate).
- Book and check out guests with a full reservation lifecycle.
- Bill rooms + extra services as **charges**, settle them with **manual** or **auto FIFO** payments, and view a financial summary per reservation.
- Manage users with role/action-based permissions (admin vs. staff).
- Audit every action via activity logs and per-user action tracking.
- Visualize hotel state on a metrics-driven dashboard.

The backend exposes a REST API (`/api/...`) consumed by the React SPA via Axios.

---

## ✨ Key Features

### 🛏️ Room Management
- Full CRUD for rooms (`POST/GET/PUT/DELETE /api/rooms`).
- "Free past-checkout" endpoint to auto-release rooms whose checkout date has passed (`POST /api/rooms/free-past-checkout`).
- Room status tracking and availability control.

### 📅 Reservation System
- Create, view, edit, and cancel reservations.
- Dedicated **checkout** endpoint that finalizes a stay (`PUT /api/reservations/checkout`).
- Reservations link guests ↔ rooms with check-in / check-out dates.

### 👤 Guest Management
- CRUD for guest records (name, contact, ID, etc.).
- Guests are referenced from reservations and payments.

### 🛎️ Service Management
- Maintain a catalog of hotel services (laundry, room service, spa, etc.).
- Services can be attached to reservations as extra charges.

### 💵 Charges
- Automatically generated nightly charges + manually added service charges.
- `POST /api/charges/check-status` recomputes/refreshes outstanding charges.
- Each charge tracks status (paid / partially paid / unpaid).

### 💳 Payments
- **Manual mode** — staff selects which charges to settle.
- **Auto mode** — FIFO allocation across the oldest unpaid charges.
- View payments per reservation, per ID, list all, or void a payment.
- **Financial summary** endpoint per reservation (total billed, paid, balance).

### 🔐 Authentication & Authorization
- **JWT-based login/logout**, password hashing with **bcryptjs**.
- `authMiddleware` protects almost every API route.
- `adminMiddleware` gates user management, registration, and the action/permission system.
- Per-user action assignments (granular permissions beyond simple roles).

### 📊 Dashboard & Statistics
- React dashboard page with stat cards (`DashboardStats.jsx`) and quick-action buttons (`QuickActions.jsx`).
- Aggregated rooms, reservations, guests, payments figures.

### 📜 Activity & User-Action Logging
- Server-side activity log (`/api/logs`) records sensitive operations.
- User-action permission system (`/api/user-actions`) lets admins assign / revoke specific page-level actions per user.
- "Available actions for user" endpoint helps the admin UI offer only un-assigned actions.

---

## 🛠️ Tech Stack

### Frontend (`frontviews/`)
| Tool | Version |
|---|---|
| React | 19 |
| Vite | 7 |
| React Router DOM | 7 |
| Tailwind CSS | 3.4 + `tailwindcss-animate` |
| Axios | 1.11 |
| Lucide React (icons) | 0.540 |
| ESLint (flat config) + `@vitejs/plugin-react-swc` | latest |

### Backend (`backend/`)
| Tool | Version |
|---|---|
| Node.js | ≥ 18 LTS |
| Express | 5 |
| MySQL2 | 3.14 (PDO-style with promise pool) |
| jsonwebtoken | 9 |
| bcryptjs | 3 |
| dotenv | 17 |
| cors | 2.8 |
| node-cron | 4 (scheduled jobs) |
| nodemon | 3 (dev) |

---

## 📂 Project Structure

```

Hotel-ERP-Sytem/

├── backend/

│   ├── config/

│   │   └── db.js                       # MySQL connection pool

│   ├── controllers/

│   │   ├── authController.js           # register / login / logout

│   │   ├── userController.js           # admin user CRUD

│   │   ├── activityLogController.js    # audit log fetching

│   │   ├── userActionController.js     # per-user permission system

│   │   ├── roomController.js           # room CRUD + free-past-checkout

│   │   ├── guestController.js          # guest CRUD

│   │   ├── reservationController.js    # reservation lifecycle + checkout

│   │   ├── serviceController.js        # service catalog

│   │   ├── chargesController.js        # charge generation & status

│   │   └── paymentsController.js       # manual + FIFO auto payments + summary

│   ├── middlewares/

│   │   ├── authMiddleware.js           # JWT verification

│   │   └── adminMiddleware.js          # admin-role gate

│   ├── models/

│   │   ├── userModel.js

│   │   ├── activityLogModel.js

│   │   ├── userActionModel.js

│   │   ├── roomModel.js

│   │   ├── guestModel.js

│   │   ├── reservationModel.js

│   │   ├── serviceModel.js

│   │   ├── chargesModel.js

│   │   └── paymentsModel.js

│   ├── routes/

│   │   ├── authRoutes.js

│   │   ├── userRoutes.js

│   │   ├── activityLogRoutes.js

│   │   ├── userActionRoutes.js

│   │   ├── roomRoutes.js

│   │   ├── guestRoutes.js

│   │   ├── reservationRoutes.js

│   │   ├── serviceRoutes.js

│   │   ├── chargesRoutes.js

│   │   └── paymentsRoutes.js

│   ├── services/

│   │   ├── activityLogService.js

│   │   └── chargesService.js

│   ├── .env                            # PORT, JWT_SECRET, DB credentials

│   ├── index.js                        # Express bootstrap, CORS, routes, DB ping

│   └── package.json

│

├── frontviews/                         # React + Vite SPA

│   ├── public/

│   ├── src/

│   │   ├── pages/

│   │   │   ├── LoginPage.jsx

│   │   │   ├── DashboardPage.jsx

│   │   │   ├── RoomsPage.jsx

│   │   │   ├── GuestsPage.jsx

│   │   │   ├── ReservationsPage.jsx

│   │   │   ├── ServicesPage.jsx

│   │   │   ├── ChargesPage.jsx

│   │   │   ├── PaymentsPage.jsx

│   │   │   ├── LogsPage.jsx

│   │   │   ├── UserManagementPage.jsx

│   │   │   └── UserActionsPage.jsx

│   │   ├── components/

│   │   │   ├── Sidebar.jsx

│   │   │   ├── DashboardStats.jsx

│   │   │   └── QuickActions.jsx

│   │   ├── services/                  # Axios API wrappers

│   │   ├── utils/

│   │   ├── styles/

│   │   ├── assets/

│   │   ├── App.jsx                    # Router + protected layout

│   │   ├── main.jsx                   # React entry

│   │   ├── App.css

│   │   └── index.css                  # Tailwind directives

│   ├── index.html

│   ├── vite.config.js

│   ├── tailwind.config.js

│   ├── postcss.config.js

│   ├── eslint.config.js

│   └── package.json

│

└── README.md

```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js 18+** and **npm**.
- **MySQL 8+** (or MariaDB 10.6+).
- A modern browser.

### 1. Clone the repository

```bash

git clone https://github.com/Abedkob/Hotel-ERP-Sytem.git

cd Hotel-ERP-Sytem

```

### 2. Set up the database

Create a MySQL database (e.g. `hotel_erp`) and import your schema. The backend expects (at minimum) these tables:

- `users` — accounts (id, name, email, password hash, role).
- `user_actions` — granular permission assignments.
- `activity_logs` — audit trail of important operations.
- `rooms` — room number, type, status, rate, etc.
- `guests` — guest details.
- `reservations` — guest ↔ room with check-in/check-out dates and status.
- `services` — catalog of hotel services and their prices.
- `charges` — line items billed against a reservation.
- `payments` — payments applied to charges (FIFO or manual).

> A `database/schema.sql` is recommended — see the **Roadmap**.

### 3. Configure backend environment

Create `backend/.env`:

```env

PORT=5000

DB_HOST=localhost

DB_USER=root

DB_PASSWORD=

DB_NAME=hotel_erp

JWT_SECRET=replace-me-with-a-long-random-string

```

### 4. Run the backend

```bash

cd backend

npm install

npm start          # or:  npx nodemon index.js  (auto-reload)

```

You should see:

```

✅ Database connected! Current time: ...

🚀 Server running on http://localhost:5000

```

### 5. Run the frontend

```bash

cd ../frontviews

npm install

npm run dev

```

Open the URL Vite prints (default: `http://localhost:5173`). The backend's CORS is pre-configured for that origin.

### 6. Log in

Insert an admin user directly in the DB (with a bcrypt-hashed password) or expose a one-off seed script, then log in at `/login`. After that, additional users can be created via the admin-only register endpoint.

---

## 🗺️ API Reference

All routes are mounted under `/api/` (see `backend/index.js`). Unless stated otherwise, every route requires a valid JWT (`authMiddleware`); admin-only routes additionally require `adminMiddleware`.

### 🔐 Auth — `/api/auth`
| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/register` | admin | Create a new user |
| POST | `/login` | public | Returns JWT |
| POST | `/logout` | user | Invalidate session/token |

### 👥 Users — `/api/users`
| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/` | admin | List users |
| GET | `/:id` | admin | Get a user |
| PUT | `/:id` | admin | Update user |
| PUT | `/:id/password` | admin | Update user password |
| DELETE | `/:id` | admin | Delete user |

### 📜 Activity Logs — `/api/logs`
Audit trail viewer (admin).

### 🎛️ User Actions (Permissions) — `/api/user-actions`
| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/` | admin | List all user-action assignments |
| GET | `/user/:user_id` | admin | Actions assigned to a user |
| GET | `/user/:user_id/available` | admin | Actions available to assign |
| GET | `/pages/actions` | admin | All pages and their possible actions |
| POST | `/` | admin | Assign an action to a user |
| DELETE | `/:id` | admin | Remove a single assignment |
| DELETE | `/user/:user_id` | admin | Remove all assignments for a user |

### 🛏️ Rooms — `/api/rooms`
| Method | Path | Purpose |
|---|---|---|
| POST | `/` | Create room |
| GET | `/` | List rooms |
| GET | `/:id` | Get room |
| PUT | `/update/:id` | Update room |
| DELETE | `/:id` | Delete room |
| POST | `/free-past-checkout` | Free rooms whose checkout date has passed |

### 👤 Guests — `/api/guests`
| Method | Path | Purpose |
|---|---|---|
| POST | `/create` | Create guest |
| GET | `/get` | List guests |
| PUT | `/update/:id` | Update guest |
| DELETE | `/delete/:id` | Delete guest |

### 🛎️ Services — `/api/services`
Standard CRUD (create / list / update / delete) following the same pattern as guests.

### 📅 Reservations — `/api/reservations`
| Method | Path | Purpose |
|---|---|---|
| POST | `/create` | Create reservation |
| GET | `/get` | List reservations |
| GET | `/get/:id` | Get reservation |
| PUT | `/update/:id` | Update reservation |
| DELETE | `/delete/:id` | Cancel/delete reservation |
| PUT | `/checkout` | Check out a reservation |

### 💵 Charges — `/api/charges`
| Method | Path | Purpose |
|---|---|---|
| POST | `/create` | Add a charge |
| GET | `/get` | List charges |
| PUT | `/update/:id` | Edit a charge |
| DELETE | `/delete/:id` | Remove a charge |
| POST | `/check-status` | Recompute charge statuses |

### 💳 Payments — `/api/payments`
| Method | Path | Purpose |
|---|---|---|
| POST | `/create` | Manual payment (select specific charges) |
| POST | `/auto` | Auto FIFO payment (oldest unpaid first) |
| GET | `/all` | List all payments |
| GET | `/reservation/:id` | Payments for a reservation |
| GET | `/:id` | Single payment |
| DELETE | `/delete/:id` | Void a payment |
| GET | `/summary/:id` | Reservation financial summary (billed / paid / balance) |

---

## 🖥️ Frontend Pages

| Route | Page | Notes |
|---|---|---|
| `/login` | `LoginPage` | Public; rendered without sidebar |
| `/` · `/dashboard` | `DashboardPage` | Stats + quick actions |
| `/rooms` | `RoomsPage` | Room CRUD |
| `/guests` | `GuestsPage` | Guest CRUD |
| `/reservations` | `ReservationsPage` | Booking lifecycle |
| `/services` | `ServicesPage` | Service catalog |
| `/charges` | `ChargesPage` | Charge management |
| `/payments` | `PaymentsPage` | Manual + auto payments, summary |
| `/logs` | `LogsPage` | Activity log viewer |
| `/users` | `UserManagementPage` | Admin user CRUD |
| `/user-actions` | `UserActionsPage` | Per-user permissions |

A persistent `Sidebar` wraps all authenticated pages; `LoginPage` is rendered standalone.

---

## 👤 Author

**Abed Al-Nabi Koubeissy**
Computer Science student — Phoenicia University, Lebanon

- 🌐 Portfolio: https://abedkob-portfolio-eight.vercel.app
- 💻 GitHub: https://github.com/Abedkob
- 📧 Email: abedkoubiessy@gmail.com

> **Co-contributor:** sofeel (per repo contributors list).

---

## ⚠️ Known Limitations

- **`backend/.env` is committed** — secrets and DB credentials must be rotated and `.env` added to `.gitignore`.
- **`backend/node_modules/` is committed** — should be in `.gitignore`; install via `npm install`.
- **Repository name has a typo** (`Hotel-ERP-Sytem`) — consider renaming to `Hotel-ERP-System` (GitHub will auto-redirect).
- **No automated tests** (the default `npm test` script just errors).
- **No DB migrations / seed file** — schema must be created manually.
- **CORS origin is hard-coded** to `http://localhost:5173` — should be configurable via env var.
- **Refresh tokens not implemented** — JWTs are single-stage.
- **Some controllers return 504 on raw GitHub fetch** (likely large files); reviewers should check `serviceRoutes.js` and `activityLogRoutes.js` directly in the repo.

---

## 🗺️ Roadmap

- [ ] Add `.gitignore` entries for `node_modules/`, `.env`, build outputs.
- [ ] Move CORS allowlist to env config.
- [ ] Provide `database/schema.sql` plus an admin-seed script.
- [ ] Add Jest / Vitest test suites for both backend and frontend.
- [ ] Add request validation (Zod / Joi) on every controller.
- [ ] Refresh-token rotation + token expiry handling on the client.
- [ ] Dockerize (Node + MySQL via `docker-compose`).
- [ ] CI workflow (lint + test on PR).
- [ ] Email/SMS notifications (booking confirmation, checkout receipt).
- [ ] Multi-language UI (English / Arabic).
- [ ] Rename repo to fix the `Sytem` → `System` typo.

---

## 📜 License

Released under the **MIT License** — free to use, modify, and adapt for educational and commercial purposes.
