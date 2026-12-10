# Event Ticket Booking System — TDD Kata

A full-stack **Event Ticket Booking System** engineered around **Clean Architecture**, **SOLID principles**, strict **Red-Green-Refactor Test-Driven Development (TDD)**, and transparent **AI Co-Worker** workflows.

> **Workspace Status**: **Phase 1 Complete** — `backend/` foundation, disk-backed SQLite Prisma schema (`User`, `Event`, `Booking`), domain error hierarchy, central error middleware, and `/api/health` are implemented and verified. Next: Phase 2 (User Authentication) in [`docs/TDD_ROADMAP.md`](./docs/TDD_ROADMAP.md).

---

## Table of Contents

- [Project Overview](#project-overview)
- [Clean Architecture](#clean-architecture)
- [Tech Stack](#tech-stack)
- [Core Features & Business Rules](#core-features--business-rules)
- [API Endpoints Summary](#api-endpoints-summary)
- [AI Co-Worker Setup & Skills](#ai-co-worker-setup--skills)
- [Local Setup & Running (Planned)](#local-setup--running-planned)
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

| Layer | Planned Technology | Purpose |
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

## Local Setup & Running (Planned)

> Commands below reflect the planned `backend/` and `frontend/` workspace layout once Phases 1–5 are implemented.

### Prerequisites

- Node.js `>= 20` (verified on `v24.18.0`)
- Git `>= 2.x`

### 1. Backend API

```powershell
cd backend
npm install
npx prisma migrate dev
npm test
npm run dev
```

### 2. Frontend SPA

```powershell
cd frontend
npm install
npm test
npm run dev
```

---

## Screenshots

> _Screenshots of the Events Dashboard, Booking Modal, My Bookings, and Admin Event Management UI will be added here once Phase 5 is completed._

---

## Test Report

### Backend (`npm --prefix backend test`) — Phase 1

- **Test Files**: `2 passed (2)` (`tests/unit/domainErrors.test.ts`, `tests/integration/errorHandler.test.ts`)
- **Tests**: `7 passed (7)`
- **Typecheck (`tsc --noEmit`)**: Passed with 0 errors

> _Additional unit, integration, frontend, and coverage reports will be added as Phases 2–6 are completed._

---

## My AI Usage

### AI Tools Used

- **Antigravity (Gemini)** — AI coding assistant used during workspace initialization and architecture design.

### How AI Was Used

- **Project Analysis & Specification**: Extracted functional requirements, API endpoints, business rules, and submission policies from the kata specification into structured documentation (`docs/ARCHITECTURE.md`, `docs/API_SPEC.md`, `docs/BUSINESS_RULES.md`, `docs/TDD_ROADMAP.md`).
- **AI Co-Worker Environment Setup**: Created repository-level rules (`AGENTS.md`, `GEMINI.md`), custom workflow skills (`.agents/skills/*/SKILL.md`), `.gitignore`, `prompts/` guidelines, and `.gitmessage` configured with the required `Co-authored-by` trailer.
- **Phase 1 Backend Foundation (TDD)**: Scaffolded `backend/` with TypeScript strict mode, Express, Zod, Vitest, Supertest, and disk-backed SQLite via Prisma; authored RED tests before implementing the pure domain error hierarchy and central error middleware.
- **Documentation**: Structured `README.md` with Clean Architecture diagrams and live Phase 1 verification metrics.

### Reflection on AI Impact

Setting up explicit specifications, rules, and modular skills *before* writing code establishes shared guardrails for both human and AI contributors—preventing premature implementation, ensuring Red-Green-Refactor discipline, and keeping every architectural boundary explicit.

> Raw, unedited AI conversation exports for all sessions are stored in [`prompts/`](./prompts/).
