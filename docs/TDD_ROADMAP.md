# TDD Implementation Roadmap

> **Current Status**: Phases 1–5 implementation is complete. Phase 6 tests, screenshots, and README updates are complete; raw transcript exports are still needed, and commit `841fd32` is missing the required co-author trailer.
> Execute each slice strictly in **RED → GREEN → REFACTOR** order with AI co-authored commits.

---

## Phase 1 — Backend Foundation & Database Setup

- [x] Initialize `backend/` (`package.json`, `tsconfig.json` strict mode, Vitest, Supertest, Express, Zod, Prisma).
- [x] Configure real disk-backed SQLite database (`prisma/schema.prisma`) with `User`, `Event`, `Booking` models and initial migration.
- [x] Add core domain error hierarchy and central error-handling middleware (TDD).

## Phase 2 — User Authentication (TDD)

- [x] **Auth Domain & Service**:
  - [x] RED/GREEN/REFACTOR: `POST /api/auth/register` (hash password, reject duplicate email `409`, validate input `400`, return JWT).
  - [x] RED/GREEN/REFACTOR: `POST /api/auth/login` (verify hash, reject invalid credentials `401`, return JWT).
- [x] **Auth Middleware**:
  - [x] RED/GREEN/REFACTOR: Reject missing/invalid JWT (`401`), enforce `ADMIN` role (`403`).

## Phase 3 — Events CRUD & Search (TDD)

- [x] RED/GREEN/REFACTOR: `POST /api/events` (Admin-only, unique `eventCode`, validation).
- [x] RED/GREEN/REFACTOR: `GET /api/events` (Upcoming events only, chronological order).
- [x] RED/GREEN/REFACTOR: `GET /api/events/search` (Filter by `name`, `venue`, `category`, `startDate`/`endDate`, `minPrice`/`maxPrice`).
- [x] RED/GREEN/REFACTOR: `PUT /api/events/:id` (Admin-only, unique `eventCode` conflict check).
- [x] RED/GREEN/REFACTOR: `DELETE /api/events/:id` (Admin-only, `404` on missing).

## Phase 4 — Bookings, Seat Management & Business Rules (TDD)

- [x] RED/GREEN/REFACTOR: `POST /api/events/:id/book` (Integer `>= 1`, `<= seatsAvailable`, no past events, atomic seat decrement, snapshot `totalPrice`).
- [x] RED/GREEN/REFACTOR: `POST /api/events/:id/add-seats` (Admin-only, positive integer seats).
- [x] RED/GREEN/REFACTOR: `GET /api/bookings/me` (Authenticated user's own bookings with event summary).
- [x] RED/GREEN/REFACTOR: `POST /api/bookings/:id/cancel` (Owner-only, before event start, prevent double cancellation, atomic seat return).
- [x] Integration suite against real SQLite database + coverage report generation.

## Phase 5 — Frontend SPA (React + Tailwind CSS + TypeScript)

- [x] Initialize `frontend/` (Vite + React + TypeScript + Tailwind CSS + Vitest + React Testing Library).
- [x] Implement Auth flows (Register & Login pages, JWT persistence, role-aware navigation).
- [x] Implement Events Dashboard (upcoming events grid, search & multi-filter bar).
- [x] Implement Booking modal & disabled states (`Sold Out` / `Event Started`).
- [x] Implement `"My Bookings"` page with status badges and conditional `"Cancel"` action.
- [x] Implement Admin UI (Create, Edit, Delete Event, Add Seats).
- [x] Capture application screenshots for `README.md`.

## Phase 6 — Final Verification & Submission Prep

- [x] Run full backend & frontend test suites and record actual test report in `README.md`.
- [ ] Export complete, unedited AI session transcripts into `prompts/`.
- [x] Finalize `README.md` (`My AI Usage`, screenshots, setup instructions).
- [ ] Resolve submission history requirements: commit `841fd32` lacks a `Co-authored-by` trailer; generate/verify a `.bundle` if required.
