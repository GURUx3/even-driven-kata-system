# Business Rules & Test Acceptance Matrix

Every rule below maps directly to required TDD unit and integration test cases.

---

## Rule 1 — Unique Event Code

- **Statement**: No two events may share an `eventCode`. Adding or updating an event with a code that already exists must be rejected with a clear error (`409 Conflict`).
- **Required Tests**:
  - Creating two events with identical `eventCode` fails on the second call (`409`).
  - Updating Event B to use Event A's `eventCode` fails (`409`).
  - Updating Event A while keeping Event A's own `eventCode` succeeds (`200`).
  - Case sensitivity/trimming normalization is applied consistently (`" CONF-1 "` → `"CONF-1"`).

## Rule 2 — Ticket Count Validation

- **Statement**: `tickets` must be a whole number `>= 1` and `<= seatsAvailable`. Invalid requests must be rejected with a clear error, and `seatsAvailable` must remain unchanged.
- **Required Tests**:
  - `tickets = 0` → rejected (`400`), `seatsAvailable` unchanged.
  - `tickets = -2` → rejected (`400`), `seatsAvailable` unchanged.
  - `tickets = 1.5` (non-integer) → rejected (`400`), `seatsAvailable` unchanged.
  - `tickets = "two"` / missing → rejected (`400`), `seatsAvailable` unchanged.
  - `tickets = seatsAvailable + 1` → rejected (`409`), `seatsAvailable` unchanged.
  - `tickets = seatsAvailable` (exact sell-out) → succeeds (`201`), `seatsAvailable` becomes `0`.
  - Concurrent bookings exceeding remaining seats allow at most total available seats and reject overflow.

## Rule 3 — No Past Events

- **Statement**: An event whose `dateTime` has already passed (`dateTime <= now`) cannot be booked.
- **Required Tests**:
  - Booking an event with `dateTime` 1 minute in the past → rejected (`400`), `seatsAvailable` unchanged.
  - Booking an event with `dateTime === now` → rejected (`400`).
  - Upcoming events listing (`GET /api/events`) excludes past events.

## Rule 4 — Booking Record Integrity

- **Statement**: Every successful booking stores `userId`, `eventId`, `tickets`, `totalPrice` (`ticketPrice` at booking time × `tickets`), `bookedAt`, and `status` (`confirmed` or `cancelled`).
- **Required Tests**:
  - Creating a booking for 3 tickets at `250.00` stores `totalPrice === 750.00` and `status === "confirmed"`.
  - Later updating the event's `ticketPrice` to `500.00` does **not** alter the existing booking's `totalPrice`.
  - `bookedAt` is recorded automatically at booking time.

## Rule 5 — Cancellation Guards & Seat Restoration

- **Statement**: Only the user who made a booking can cancel it, and only before the event starts. Cancelling marks the booking as `cancelled` and returns its tickets to `seatsAvailable`. A booking cannot be cancelled twice.
- **Required Tests**:
  - Owner cancels before event start → `status` becomes `"cancelled"`, `event.seatsAvailable` increases by `booking.tickets`.
  - Different user attempts to cancel → rejected (`403 Forbidden`), status remains `"confirmed"`, seats unchanged.
  - Even an Admin who did *not* make the booking cannot cancel another user's booking via `/api/bookings/:id/cancel` (`403 Forbidden` — rule states *"Only the user who made a booking can cancel it"*).
  - Owner attempts to cancel after event start (`event.dateTime <= now`) → rejected (`400`), status remains `"confirmed"`, seats unchanged.
  - Owner attempts to cancel the same booking a second time → rejected (`400` / `409`), `seatsAvailable` is **not** incremented twice.

## Rule 6 — Admin Seat Additions

- **Statement**: Admins can add seats to an event (`POST /api/events/:id/add-seats` with `{ "seats": 50 }`).
- **Required Tests**:
  - Admin adding `50` seats increments `seatsAvailable` by `50`.
  - Non-admin user receives `403 Forbidden`.
  - `seats <= 0` or non-integer receives `400 Bad Request`.
