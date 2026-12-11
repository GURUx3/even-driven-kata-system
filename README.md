# Event Ticket Booking System — TDD Kata

A full-stack **Event Ticket Booking System** engineered around **Clean Architecture**, **SOLID principles**, strict **Red-Green-Refactor Test-Driven Development (TDD)**, and transparent **AI Co-Worker** workflows.

> **Workspace Status**: **Phases 1–5 Implemented** — disk-backed SQLite persistence, authentication, Events CRUD/search, atomic ticket booking/cancellation, seat management, booking history, and the React frontend are implemented and verified. Frontend screenshots and final submission preparation remain; see [`docs/TDD_ROADMAP.md`](./docs/TDD_ROADMAP.md).

---

## Table of Contents

- [Project Overview](#project-overview)
- [Clean Architecture](#clean-architecture)
- [Tech Stack](#tech-stack)
- [Core Features & Business Rules](#core-features--business-rules)
- [API Endpoints Summary](#api-endpoints-summary)
- [AI Co-Worker Setup & Skills](#ai-co-worker-setup--skills)
- [Local Setup & Running](#local-setup--running)
- [Screenshots](#screenshots)
- [Test Report](#test-report)
- [My AI Usage](#my-ai-usage)

---

## Project Overview

The Event Ticket Booking System enables users to discover upcoming events, search and filter by multiple criteria, book tickets with real-time seat validation, and manage or cancel bookings. Administrators can create, update, and delete events as well as add seat capacity.

All backend logic, database persistence, and frontend workflows are specified prior to coding so every slice can be built test-first with verifiable commit history.

---

## Clean Architecture

The system enforces strict **inward dependency direction** across four layers so core business rules stay decoupled from Express, Prisma, and React:

```mermaid
flowchart TB
    subgraph Client["Frontend SPA (React + TypeScript + Tailwind CSS)"]
        Pages["Pages & Components"] --> Hooks["Hooks & Auth Context"] --> ApiClient["Typed API Client"]
    end

    subgraph Server["Backend API (Node.js + TypeScript + Express)"]
        Presentation["Presentation Layer\nRoutes • Zod Validators • Controllers • Auth/RBAC Middleware"]
        Application["Application Layer\nAuthService • EventService • BookingService • DTOs"]
        Domain["Domain Core (Zero Framework Imports)\nEntities • Business Rules • Domain Errors • Repository & Port Interfaces"]
        Infrastructure["Infrastructure Layer\nPrisma Repositories • UnitOfWork • Bcrypt • JWT • SystemClock"]

        Presentation --> Application
        Application --> Domain
        Infrastructure -. implements .-> Domain
    end

    ApiClient -->|REST / JSON + Bearer JWT| Presentation
    Infrastructure --> DB[("Persistent Database\nSQLite (dev.db) / PostgreSQL")]
```

### Repository Layout

```text
even-driven-kata-system/
├── AGENTS.md                        # Universal AI co-worker engineering charter
├── GEMINI.md                        # Antigravity workflow & skill activation guide
├── README.md                        # Project overview, architecture, setup, test report & AI usage
├── .gitmessage                      # Conventional + TDD + Co-authored-by commit template
├── .gitignore
├── .agents/
│   └── skills/
│       ├── tdd-red-green-refactor/  # Enforces Red -> Green -> Refactor test-first discipline
│       ├── event-booking-domain/    # Canonical endpoints, RBAC matrix, and 5 business rules
│       ├── clean-architecture-kata/ # SOLID layering & React + Tailwind guidelines
│       └── ai-coauthor-git/         # Co-authored-by commit trailers & prompts/ archiving
├── docs/
│   ├── ARCHITECTURE.md              # Detailed layers, ER diagram, SOLID & concurrency design
│   ├── API_SPEC.md                  # Full REST endpoint contracts & error formats
│   ├── BUSINESS_RULES.md            # Test acceptance matrix for all domain invariants
│   └── TDD_ROADMAP.md               # Vertical-slice TDD execution checklist
├── prompts/                         # Complete, unedited AI session history
├── backend/                         # Backend REST API (scaffolded in Phase 1)
└── frontend/                        # React + Tailwind SPA (scaffolded in Phase 5)
```

For full details, see:
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- [`docs/API_SPEC.md`](./docs/API_SPEC.md)
- [`docs/BUSINESS_RULES.md`](./docs/BUSINESS_RULES.md)
- [`docs/TDD_ROADMAP.md`](./docs/TDD_ROADMAP.md)

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Backend Runtime** | Node.js (v24+) & TypeScript (`strict`) | Type-safe REST API |
| **Web Framework** | Express + Zod | Routing, request validation, centralized error handling |
| **Database & ORM** | Prisma + Disk-backed SQLite / PostgreSQL | Persistent storage & atomic transactions (no in-memory DB) |
| **Authentication** | JWT (`jsonwebtoken`) + `bcryptjs` | Token-based auth & role-based access control (`USER` / `ADMIN`) |
| **Backend Testing** | Vitest + Supertest | Unit tests (repository doubles) & API integration tests |
| **Frontend SPA** | React + TypeScript + Vite + Tailwind CSS | Responsive modern UI |
| **Frontend Testing** | Vitest + React Testing Library | Component & user-flow tests |

---

## Core Features & Business Rules

1. **Unique Event Code**: Duplicate `eventCode` values on creation or update are rejected (`409 Conflict`).
2. **Ticket Count Validation**: Requested `tickets` must be a whole number `>= 1` and `<= seatsAvailable`; rejected requests never mutate available seats.
3. **No Past Events**: Events whose `dateTime` has already passed cannot be booked.
4. **Booking Record Snapshot**: Confirmed bookings persist `user`, `event`, `tickets`, `totalPrice` (`ticketPrice` at booking time × `tickets`), `bookedAt`, and `status` (`confirmed` | `cancelled`).
5. **Cancellation & Seat Restoration**: Only the booking owner can cancel, only before the event starts, and never twice. Cancelling atomically marks the booking `cancelled` and returns tickets to `seatsAvailable`.

---

## API Endpoints Summary

| Domain | Method & Path | Access | Description |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST /api/auth/register` | Public | Register a new user account |
| **Auth** | `POST /api/auth/login` | Public | Authenticate user and issue JWT |
| **Events** | `POST /api/events` | Admin | Create a new event |
| **Events** | `GET /api/events` | Authenticated | List all upcoming events |
| **Events** | `GET /api/events/search` | Authenticated | Search by name, venue, category, date range, price range |
| **Events** | `PUT /api/events/:id` | Admin | Update event details |
| **Events** | `DELETE /api/events/:id` | Admin | Delete an event |
| **Bookings** | `POST /api/events/:id/book` | Authenticated | Book tickets for an event |
| **Bookings** | `POST /api/events/:id/add-seats` | Admin | Add seat capacity to an event |
| **Bookings** | `GET /api/bookings/me` | Authenticated | View logged-in user's bookings |
| **Bookings** | `POST /api/bookings/:id/cancel` | Owner | Cancel booking and restore seats |

---

## AI Co-Worker Setup & Skills

This repository is pre-configured with project rules and progressive skills so any AI co-worker automatically adheres to the kata guidelines:

- **Engineering Charter**: [`AGENTS.md`](./AGENTS.md) and [`GEMINI.md`](./GEMINI.md)
- **Domain & Process Skills** (`.agents/skills/`):
  - `tdd-red-green-refactor` — enforces test-first commits and coverage verification
  - `event-booking-domain` — enforces endpoint contracts, RBAC, and the 5 business rules
  - `clean-architecture-kata` — enforces inward dependency rules and SOLID boundaries
  - `ai-coauthor-git` — enforces `Co-authored-by:` commit trailers (with two blank lines) and `prompts/` archiving
- **Git Commit Template**: `.gitmessage` is configured locally via `git config commit.template .gitmessage`.

---

## Local Setup & Running

### Prerequisites

- Node.js `>= 20` (verified on `v24.18.0`)
- Git `>= 2.x`

### 1. Backend API

Run these commands from the repository root. Start the API and frontend in separate terminals.

```powershell
npm --prefix backend install
npm --prefix backend run prisma:migrate
npm --prefix backend run dev
```

### 2. Frontend SPA

```powershell
npm --prefix frontend install
npm --prefix frontend run dev
```

The frontend uses `http://localhost:4000/api` by default. Set `VITE_API_URL` when the API is hosted elsewhere.

---

## Screenshots

> _Screenshots of the Events Dashboard, Booking Modal, My Bookings, and Admin Event Management UI remain to be captured._

---

## Test Report

### Backend (`npm --prefix backend test`) — Phase 1

- **Test Files**: `2 passed (2)` (`tests/unit/domainErrors.test.ts`, `tests/integration/errorHandler.test.ts`)
- **Tests**: `7 passed (7)`
- **Typecheck (`tsc --noEmit`)**: Passed with 0 errors

### Backend — Phase 2 (User Authentication)

- **Test Files**: `6 passed (6)`
- **Tests**: `27 passed (27)` using `npm --prefix backend run test:coverage`
- **Typecheck (`npm --prefix backend run typecheck`)**: Passed
- **Build (`npm --prefix backend run build`)**: Passed
- **Coverage**: 93.35% statements/lines, 88.63% branches, 97.56% functions
- **Integration persistence**: Registration verified against disk-backed SQLite; stored password differs from plaintext.

### Backend — Phase 3 (Events CRUD & Search)

- **Integration tests**: `33 passed (33)` against disk-backed SQLite, including CRUD, RBAC, validation, uniqueness, search filters, and upcoming-event ordering.
- **Combined backend suite**: `7 passed (7)` test files, `60 passed (60)` tests using `npm --prefix backend run test:coverage`.
- **Coverage**: 92.27% statements/lines, 90.52% branches, 97.33% functions.
- **Typecheck (`npm --prefix backend run typecheck`)**: Passed.
- **Build (`npm --prefix backend run build`)**: Passed.

### Backend — Phase 4 (Bookings & Seat Management)

- **Integration tests**: `30 passed (30)` against disk-backed SQLite, including validation boundaries, snapshot integrity, ownership, exact event-start time, atomic seat restoration, and concurrent booking/cancellation.
- **Combined backend suite**: `8 passed (8)` test files, `90 passed (90)` tests using `npm --prefix backend run test:coverage`.
- **Coverage**: 93.32% statements/lines, 91.08% branches, 97.16% functions.
- **Typecheck (`npm --prefix backend run typecheck`)**: Passed.
- **Build (`npm --prefix backend run build`)**: Passed.

### Frontend — Phase 5 (React SPA)

- **Test Files**: `9 passed (9)` using `npm --prefix frontend test`.
- **Tests**: `23 passed (23)` covering authentication state, API clients, event-card states, page flows, admin actions, and protected routes.
- **Build (`npm --prefix frontend run build`)**: Passed (TypeScript project build and Vite production bundle).
- **Lint (`npm --prefix frontend run lint`)**: Completed with no errors and 6 React lint warnings.

### Full Regression Verification

- **Backend**: `8 passed (8)` test files, `90 passed (90)` tests using `npm --prefix backend test`.
- **Backend typecheck (`npm --prefix backend run typecheck`)**: Passed.
- **Frontend**: `9 passed (9)` test files, `23 passed (23)` tests; production build passed.

---

## My AI Usage

### AI Tools Used

- **Antigravity (Gemini)** — AI coding assistant used during workspace initialization and architecture design.
- **Copilot SDK in VS Code** — AI assistant used to implement and verify the Phase 2 authentication, Phase 3 events, Phase 4 booking APIs, and Phase 5 React frontend.

### How AI Was Used

- **Project Analysis & Specification**: Extracted functional requirements, API endpoints, business rules, and submission policies from the kata specification into structured documentation (`docs/ARCHITECTURE.md`, `docs/API_SPEC.md`, `docs/BUSINESS_RULES.md`, `docs/TDD_ROADMAP.md`).
- **AI Co-Worker Environment Setup**: Created repository-level rules (`AGENTS.md`, `GEMINI.md`), custom workflow skills (`.agents/skills/*/SKILL.md`), `.gitignore`, `prompts/` guidelines, and `.gitmessage` configured with the required `Co-authored-by` trailer.
- **Phase 1 Backend Foundation (TDD)**: Scaffolded `backend/` with TypeScript strict mode, Express, Zod, Vitest, Supertest, and disk-backed SQLite via Prisma; authored RED tests before implementing the pure domain error hierarchy and central error middleware.
- **Phase 2 User Authentication (TDD)**: Connected the auth service and security adapters to registration/login routes, added request validation and the Prisma user repository, then verified the existing failing-first integration tests, JWT/RBAC middleware tests, disk-backed persistence, and coverage.
- **Phase 3 Events CRUD & Search (TDD)**: Added failing-first disk-backed API tests and the event domain port, application service, Prisma repository, validation/controller/routes, and admin authorization; verified CRUD/search cases and isolated the integration suite's SQLite database.
- **Phase 4 Bookings & Seat Management (TDD)**: Added failing-first integration tests for booking, cancellation, ownership, validation, snapshots, and concurrency; implemented transaction-backed seat reservation/restoration, booking history, admin seat additions, and test-clock injection.
- **Phase 5 Frontend SPA (TDD)**: Added tests for authentication state, API interactions, event and booking flows, admin event management, and protected routes; implemented the responsive React/Tailwind UI and verified all frontend tests and the production build.
- **Documentation**: Structured `README.md` with Clean Architecture diagrams and live Phase 1 verification metrics.

### Reflection on AI Impact

Setting up explicit specifications, rules, and modular skills *before* writing code establishes shared guardrails for both human and AI contributors—preventing premature implementation, ensuring Red-Green-Refactor discipline, and keeping every architectural boundary explicit.

> Raw, unedited AI conversation exports for all sessions are stored in [`prompts/`](./prompts/).
