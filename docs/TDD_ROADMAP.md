# TDD Implementation Roadmap

> **Current Status**: Environment, architecture, rules, and skills setup complete. Implementation has **not** started yet.
> Execute each slice strictly in **RED → GREEN → REFACTOR** order with AI co-authored commits.

---

## Phase 1 — Backend Foundation & Database Setup

- [ ] Initialize `backend/` (`package.json`, `tsconfig.json` strict mode, Vitest, Supertest, Express, Zod, Prisma).
- [ ] Configure real disk-backed SQLite database (`prisma/schema.prisma`) with `User`, `Event`, `Booking` models and initial migration.
- [ ] Add core domain error hierarchy and central error-handling middleware (TDD).

## Phase 2 — User Authentication (TDD)

- [ ] **Auth Domain & Service**:
  - [ ] RED/GREEN/REFACTOR: `POST /api/auth/register` (hash password, reject duplicate email `409`, validate input `400`, return JWT).
  - [ ] RED/GREEN/REFACTOR: `POST /api/auth/login` (verify hash, reject invalid credentials `401`, return JWT).
- [ ] **Auth Middleware**:
  - [ ] RED/GREEN/REFACTOR: Reject missing/invalid JWT (`401`), enforce `ADMIN` role (`403`).

## Phase 3 — Events CRUD & Search (TDD)

- [ ] RED/GREEN/REFACTOR: `POST /api/events` (Admin-only, unique `eventCode`, validation).
- [ ] RED/GREEN/REFACTOR: `GET /api/events` (Upcoming events only, chronological order).
- [ ] RED/GREEN/REFACTOR: `GET /api/events/search` (Filter by `name`, `venue`, `category`, `startDate`/`endDate`, `minPrice`/`maxPrice`).
- [ ] RED/GREEN/REFACTOR: `PUT /api/events/:id` (Admin-only, unique `eventCode` conflict check).
- [ ] RED/GREEN/REFACTOR: `DELETE /api/events/:id` (Admin-only, `404` on missing).

## Phase 4 — Bookings, Seat Management & Business Rules (TDD)

- [ ] RED/GREEN/REFACTOR: `POST /api/events/:id/book` (Integer `>= 1`, `<= seatsAvailable`, no past events, atomic seat decrement, snapshot `totalPrice`).
- [ ] RED/GREEN/REFACTOR: `POST /api/events/:id/add-seats` (Admin-only, positive integer seats).
- [ ] RED/GREEN/REFACTOR: `GET /api/bookings/me` (Authenticated user's own bookings with event summary).
- [ ] RED/GREEN/REFACTOR: `POST /api/bookings/:id/cancel` (Owner-only, before event start, prevent double cancellation, atomic seat return).
- [ ] Integration suite against real SQLite database + coverage report generation.

## Phase 5 — Frontend SPA (React + Tailwind CSS + TypeScript)

- [ ] Initialize `frontend/` (Vite + React + TypeScript + Tailwind CSS + Vitest + React Testing Library).
- [ ] Implement Auth flows (Register & Login pages, JWT persistence, role-aware navigation).
- [ ] Implement Events Dashboard (upcoming events grid, search & multi-filter bar).
- [ ] Implement Booking modal & disabled states (`Sold Out` / `Event Started`).
- [ ] Implement `"My Bookings"` page with status badges and conditional `"Cancel"` action.
- [ ] Implement Admin UI (Create, Edit, Delete Event, Add Seats).
- [ ] Capture application screenshots for `README.md`.

## Phase 6 — Final Verification & Submission Prep

- [ ] Run full backend & frontend test suites and record actual test report in `README.md`.
- [ ] Export complete, unedited AI session transcripts into `prompts/`.
- [ ] Finalize `README.md` (`My AI Usage`, screenshots, setup instructions).
- [ ] Verify Git commit history (`Co-authored-by` trailers) and optionally generate/verify `.bundle`.
