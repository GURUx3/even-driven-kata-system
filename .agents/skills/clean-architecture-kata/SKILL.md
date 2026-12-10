---
name: clean-architecture-kata
description: >-
  Guides SOLID design, Clean Architecture layering, error handling, and React +
  Tailwind SPA modularity for the Event Ticket Booking System. Use when
  scaffolding modules, refactoring, or reviewing architecture compliance.
---

# Clean Architecture & SOLID Guidelines

Refer to `docs/ARCHITECTURE.md` for folder diagrams and dependency direction.

## Backend Layering Rules

1. **Domain Layer (`src/domain/`)**:
   - Contains pure entities, value validations, domain error classes, and repository interfaces (`IUserRepository`, `IEventRepository`, `IBookingRepository`, `ITransactionManager`).
   - **Zero** imports from `express`, `@prisma/client`, `jsonwebtoken`, or `bcryptjs`.
2. **Application Layer (`src/application/`)**:
   - Contains use-case services (`AuthService`, `EventService`, `BookingService`) and input/output DTOs.
   - Orchestrates business rules via injected domain interfaces and ports (`IPasswordHasher`, `ITokenService`, `IClock`).
3. **Infrastructure Layer (`src/infrastructure/`)**:
   - Implements repository interfaces with Prisma + SQLite/PostgreSQL, JWT signing, bcrypt password hashing, and system clock.
   - Maps database unique-constraint / foreign-key errors cleanly into domain errors.
4. **Presentation Layer (`src/presentation/`)**:
   - Express routers, Zod request validators, auth/RBAC middleware, controllers, and global error middleware.
   - Controllers contain **zero** business logic: parse input → invoke service → return HTTP status & JSON.

## Frontend Architecture Rules (`frontend/src/`)

- **UI Technology**: HTML5, CSS3, Tailwind CSS, React + TypeScript.
- **Separation of Concerns**:
  - `api/` — Typed HTTP client with JWT interceptor.
  - `context/` or `hooks/` — Auth state, upcoming events, search/filter state, bookings state.
  - `components/` — Reusable presentational components (EventCard, BookingModal, SearchBar, Navbar).
  - `pages/` — Route-level views (Login/Register, Events Dashboard, My Bookings, Admin Panel).
- **UX Requirements**:
  - Disable `"Book"` button when `seatsAvailable === 0` or `dateTime <= now` with clear visual badge (`Sold Out` / `Event Started`).
  - Show `"Cancel"` button only on `confirmed` bookings whose event has not started.
  - Expose Admin controls (create/update/delete event, add seats) only when authenticated as `ADMIN`.

## Architecture Review Checklist

- [ ] No circular imports across layers.
- [ ] Every service receives its dependencies via constructor injection.
- [ ] All money/seat updates run inside a transaction.
- [ ] Duplicate logic is extracted into shared helpers.
