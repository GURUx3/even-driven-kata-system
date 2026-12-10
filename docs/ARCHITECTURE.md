# System Architecture — Event Ticket Booking System

This document defines the clean, layered architecture for both the **Backend REST API** and the **Frontend SPA**, adhering strictly to **SOLID principles**, **Clean Architecture dependency rules**, and **Test-Driven Development (TDD)**.

---

## 1. High-Level Architecture

```mermaid
flowchart LR
    Client["React + Tailwind SPA\n(Vite + TypeScript)"] -->|HTTPS / JSON + JWT| API["Express REST API\n(Presentation Layer)"]
    API --> App["Application Services\n(Use Cases & DTOs)"]
    App --> Domain["Domain Core\n(Entities, Rules, Repository Ports)"]
    Infra["Infrastructure Layer\n(Prisma Repositories, JWT, Bcrypt)"] --> Domain
    Infra --> DB[("Persistent Database\nSQLite / PostgreSQL")]
```

### Dependency Rule

Source code dependencies always point **inward** toward the Domain Core:

```text
Presentation (Express / Controllers / Zod)
        │
        ▼
Application (AuthService, EventService, BookingService)
        │
        ▼
Domain (Entities, Domain Errors, Repository & Port Interfaces)
        ▲
        │ implements
Infrastructure (Prisma Repositories, BcryptHasher, JwtTokenService, SystemClock)
```

---

## 2. Planned Repository Structure

```text
even-driven-kata-system/
├── AGENTS.md                        # Universal AI co-worker engineering charter
├── GEMINI.md                        # Antigravity workflow & active skills guide
├── README.md                        # Project overview, architecture, setup, test report & My AI Usage
├── .gitmessage                      # Conventional + TDD + Co-authored-by commit template
├── .gitignore
├── .agents/
│   └── skills/                      # Domain, TDD, Clean Architecture & Git AI co-author skills
├── docs/
│   ├── ARCHITECTURE.md              # This file
│   ├── API_SPEC.md                  # REST API endpoints, DTOs, status codes
│   ├── BUSINESS_RULES.md            # Domain invariants & edge-case test matrix
│   └── TDD_ROADMAP.md               # Vertical-slice Red-Green-Refactor plan
├── prompts/                         # Raw, unedited AI chat logs (Assessment Deliverable)
├── backend/                         # (To be scaffolded during TDD Phase 1)
│   ├── prisma/
│   │   └── schema.prisma            # Persistent DB schema (SQLite / PostgreSQL)
│   ├── src/
│   │   ├── domain/
│   │   │   ├── entities/            # User, Event, Booking
│   │   │   ├── errors/              # DomainError, ConflictError, ValidationError, ForbiddenError, NotFoundError
│   │   │   └── ports/               # IUserRepository, IEventRepository, IBookingRepository, IPasswordHasher, ITokenService, IClock, IUnitOfWork
│   │   ├── application/
│   │   │   ├── dto/                 # Request/Response types
│   │   │   └── services/            # AuthService, EventService, BookingService
│   │   ├── infrastructure/
│   │   │   ├── config/              # Env validation
│   │   │   ├── database/            # Prisma client & transaction manager
│   │   │   ├── repositories/        # PrismaUserRepository, PrismaEventRepository, PrismaBookingRepository
│   │   │   └── security/            # BcryptPasswordHasher, JwtTokenService
│   │   ├── presentation/
│   │   │   ├── middleware/          # authMiddleware, adminMiddleware, validateRequest, errorHandler
│   │   │   ├── validators/          # Zod schemas
│   │   │   ├── controllers/         # AuthController, EventController, BookingController
│   │   │   └── routes/              # authRoutes, eventRoutes, bookingRoutes
│   │   ├── app.ts                   # Composition root (DI wiring)
│   │   └── server.ts                # HTTP server entrypoint
│   └── tests/
│       ├── unit/                    # Pure service & domain tests with in-memory fakes
│       └── integration/             # Supertest API tests against real disk SQLite test DB
└── frontend/                        # (To be scaffolded during TDD Phase 5)
    └── src/
        ├── api/                     # Typed fetch/axios client with Bearer token handling
        ├── types/                   # Shared UI TypeScript interfaces
        ├── context/                 # AuthContext (JWT session, role, login/logout)
        ├── hooks/                   # useEvents, useBookings
        ├── components/              # Navbar, EventCard, SearchFilters, BookingModal, AdminEventForm, AddSeatsModal
        ├── pages/                   # LoginPage, RegisterPage, DashboardPage, MyBookingsPage, AdminPage
        └── __tests__/               # React Testing Library & Vitest component/flow tests
```

---

## 3. Database Schema (ER Diagram)

The database must be a real, persistent database (disk-backed SQLite via `DATABASE_URL="file:./dev.db"` for zero-config local execution, or PostgreSQL in production — never an in-memory database).

```mermaid
erDiagram
    USERS ||--o{ BOOKINGS : places
    EVENTS ||--o{ BOOKINGS : has

    USERS {
        string id PK
        string name
        string email UK
        string password_hash
        string role "USER | ADMIN"
        datetime created_at
    }

    EVENTS {
        string id PK
        string event_code UK
        string name
        string venue
        string category "concert | conference | sports | theatre | ..."
        datetime date_time
        float ticket_price
        int seats_available
        datetime created_at
        datetime updated_at
    }

    BOOKINGS {
        string id PK
        string user_id FK
        string event_id FK
        int tickets
        float total_price "ticket_price_at_booking * tickets"
        datetime booked_at
        string status "confirmed | cancelled"
    }
```

---

## 4. SOLID Principles in Practice

- **Single Responsibility (SRP)**: Controllers parse/validate HTTP; Services enforce business use-cases; Repositories translate domain models to Prisma queries; Error middleware serializes errors.
- **Open/Closed (OCP)**: Search filtering uses composable filter criteria rather than branching per query combination; domain errors extend a single `AppError` hierarchy.
- **Liskov Substitution (LSP)**: Test repository doubles and Prisma repositories implement identical `I*Repository` contracts with identical postconditions.
- **Interface Segregation (ISP)**: Separate `IPasswordHasher`, `ITokenService`, `IClock`, and focused entity repositories instead of monolithic service containers.
- **Dependency Inversion (DIP)**: `BookingService` and `EventService` depend strictly on `domain/ports/*` interfaces injected at the composition root (`app.ts`).

---

## 5. Concurrency & Transaction Safety

1. **Booking Tickets (`POST /api/events/:id/book`)**:
   - Executes inside a database transaction (`IUnitOfWork` / `prisma.$transaction`).
   - Atomically checks `date_time > now` and decrements `seats_available` with a guarded conditional update (`WHERE id = :id AND seats_available >= :tickets`) so concurrent requests cannot oversell seats.
2. **Cancelling a Booking (`POST /api/bookings/:id/cancel`)**:
   - Executes inside a transaction.
   - Verifies ownership (`booking.userId === currentUser.id`), event has not started (`event.dateTime > now`), and `booking.status === 'confirmed'`.
   - Atomically transitions status to `cancelled` (`WHERE id = :id AND status = 'confirmed'`) and increments `event.seats_available` by `booking.tickets`.
