---
name: event-booking-domain
description: >-
  Provides the canonical entities, REST endpoints, authorization matrix, and
  five core business rules for the Event Ticket Booking System. Use when
  implementing or testing auth, events, bookings, search, or frontend flows.
---

# Event Ticket Booking Domain Reference

Consult `docs/API_SPEC.md` and `docs/BUSINESS_RULES.md` for full schemas and payload examples.

## Core Entities

- **User**: `id`, `name`, `email` (unique), `passwordHash`, `role` (`USER` | `ADMIN`), `createdAt`.
- **Event**: `id`, `eventCode` (unique), `name`, `venue`, `category` (`concert` | `conference` | `sports` | `theatre` | etc.), `dateTime` (ISO 8601 UTC), `ticketPrice`, `seatsAvailable`, `createdAt`, `updatedAt`.
- **Booking**: `id`, `userId`, `eventId`, `tickets`, `totalPrice` (`ticketPriceAtBooking * tickets`), `bookedAt`, `status` (`confirmed` | `cancelled`).

## Protected REST Endpoints

- **Auth (Public)**:
  - `POST /api/auth/register`
  - `POST /api/auth/login`
- **Events (Protected — JWT required)**:
  - `POST /api/events` (Admin only)
  - `GET /api/events` (Upcoming events, `dateTime > now`)
  - `GET /api/events/search` (Filter by `name`, `venue`, `category`, `startDate`/`endDate`, `minPrice`/`maxPrice`)
  - `PUT /api/events/:id` (Admin only)
  - `DELETE /api/events/:id` (Admin only)
- **Bookings (Protected — JWT required)**:
  - `POST /api/events/:id/book` (Body: `{ "tickets": number }`)
  - `POST /api/events/:id/add-seats` (Admin only; Body: `{ "seats": number }`)
  - `GET /api/bookings/me` (Logged-in user's bookings)
  - `POST /api/bookings/:id/cancel` (Booking owner only)

## Five Critical Business Rules

1. **Unique Event Code**: Reject duplicate `eventCode` on create or update (`409 Conflict`).
2. **Ticket Count Validation**: `tickets` must be an integer `>= 1` and `<= seatsAvailable`. Invalid bookings must never mutate `seatsAvailable`.
3. **No Past Events**: Booking an event with `dateTime <= now` must fail (`400`/`422`).
4. **Booking Record Snapshot**: Store `totalPrice = event.ticketPrice * tickets` at booking time so later price edits do not rewrite historical bookings.
5. **Cancellation Guards**: Only the user who created the booking can cancel it, only when `event.dateTime > now`, and only once (`status !== 'cancelled'`). Cancelling atomically marks `cancelled` and returns `tickets` to `seatsAvailable`.

## Validation Check

When adding or modifying any endpoint, verify:
1. Unauthenticated requests return `401 Unauthorized`.
2. Non-admin calls to Admin routes return `403 Forbidden`.
3. Non-owner cancellation attempts return `403 Forbidden`.
4. All 5 business rules have explicit negative tests.
