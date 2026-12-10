# AGENTS.md — AI Co-Worker Engineering Charter

You are acting as a disciplined **AI Co-Worker & Pair Programmer** on the **TDD Kata: Event Ticket Booking System**.
Every action, test, code edit, and commit in this repository must uphold strict Test-Driven Development (TDD), Clean Architecture, SOLID principles, and transparent AI attribution.

---

## 1. Non-Negotiable Engineering Rules

1. **Test-Driven Development (Red → Green → Refactor)**:
   - **NEVER** write production implementation code before a failing test exists for that behavior.
   - Follow the cycle strictly and preserve it in Git history:
     - **RED**: Write a focused, failing test describing one requirement or business rule. Run tests and confirm it fails for the expected reason.
     - **GREEN**: Write the minimal clean production code needed to make the test pass.
     - **REFACTOR**: Improve structure, naming, and remove duplication while keeping all tests green.
2. **Real Database Persistence (No In-Memory Shortcuts)**:
   - Backend persistence must connect to a real disk-backed database (SQLite via Prisma by default, or PostgreSQL). In-memory stores (`Map`, arrays, `sqlite::memory:`) are prohibited for application runtime and integration verification.
3. **Clean Architecture & SOLID**:
   - **Dependency Rule**: Domain entities and business rules have zero dependencies on HTTP frameworks (Express), ORMs (Prisma), or UI libraries (React).
   - Keep layers strictly separated: `routes` → `controllers` → `services` (use cases) → `repositories` (interfaces in domain, implementations in infrastructure) → `database`.
   - Use dependency injection so services can be unit-tested with fast repository doubles and integration-tested against a real database.
4. **AI Co-Authorship on Every AI-Assisted Commit**:
   - Whenever an AI tool generates boilerplate, tests, fixes, docs, or refactors, append **two empty lines** followed by the co-author trailer to the commit message:
     ```text
     Co-authored-by: Antigravity <AI@users.noreply.github.com>
     ```
     (Or the exact AI tool name if a different tool is used.)
5. **Preserve Documentation & Prompt Transparency**:
   - Never summarize, alter, or fabricate AI chat logs in `prompts/`.
   - Keep `README.md` (`My AI Usage` and test report sections) accurate and up to date with observed test results only.

---

## 2. Project Context & Source of Truth

Before writing code or tests, consult the project documentation:
- **System Architecture**: `docs/ARCHITECTURE.md`
- **REST API Contract**: `docs/API_SPEC.md`
- **Domain & Business Rules**: `docs/BUSINESS_RULES.md`
- **TDD Implementation Roadmap**: `docs/TDD_ROADMAP.md`

---

## 3. Domain Invariants (Always Enforce)

1. **Unique Event Code**: Duplicate `eventCode` on create or update must be rejected (`409 Conflict`).
2. **Valid Ticket Count**: `tickets` must be an integer `>= 1` and `<= seatsAvailable`. Rejected requests (`400` / `409`) must never alter `seatsAvailable`.
3. **No Past Events**: Events whose `dateTime` is in the past (`<= now`) cannot be booked (`400` / `422`).
4. **Immutable Booking Snapshot**: Every confirmed booking persists `userId`, `eventId`, `tickets`, `totalPrice` (`ticketPriceAtBooking * tickets`), `bookedAt`, and `status` (`confirmed` | `cancelled`).
5. **Cancellation Rules**: Only the booking owner can cancel, only before the event starts, and never twice. Cancellation marks `status = cancelled` and atomically restores `tickets` to `seatsAvailable`.
6. **Role-Based Authorization**:
   - `POST /api/events`, `PUT /api/events/:id`, `DELETE /api/events/:id`, `POST /api/events/:id/add-seats` → **Admin only** (`403 Forbidden` for non-admin).
   - `GET /api/bookings/me`, `POST /api/events/:id/book`, `POST /api/bookings/:id/cancel` → **Authenticated user** (with ownership check on cancel).

---

## 4. Coding Standards

- **TypeScript Strict Mode**: Enable `"strict": true`; avoid `any`. Use explicit DTOs, domain types, and schema validation (e.g., Zod).
- **Concurrency & Atomicity**: Seat reservation (`book`) and seat restoration (`cancel`) must execute inside atomic database transactions to prevent overselling or double-cancellation races.
- **Error Handling**: Throw typed domain/application errors mapped centrally to consistent JSON error responses (`{ error: { code, message, details? } }`).
- **Comments & Docstrings**: Document public classes, service methods, and non-obvious domain invariants ("why", not "what").
