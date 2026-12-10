# REST API Specification

Base URL: `/api`
Content-Type: `application/json`

## Authentication Header

Protected routes require a valid JWT bearer token:

```http
Authorization: Bearer <jwt_token>
```

- Missing or invalid token → `401 Unauthorized`
- Valid token lacking `ADMIN` role on admin-only endpoint → `403 Forbidden`

---

## 1. Auth Endpoints

### `POST /api/auth/register` (Public)

Registers a new user account.

- **Request Body**:
  ```json
  {
    "name": "Alice Johnson",
    "email": "alice@example.com",
    "password": "StrongPassword123!"
  }
  ```
- **Responses**:
  - `201 Created`: Returns `{ user: { id, name, email, role }, token }`
  - `400 Bad Request`: Validation error (invalid email, short password, missing name)
  - `409 Conflict`: Email already registered

### `POST /api/auth/login` (Public)

Authenticates an existing user and issues a JWT.

- **Request Body**:
  ```json
  {
    "email": "alice@example.com",
    "password": "StrongPassword123!"
  }
  ```
- **Responses**:
  - `200 OK`: Returns `{ user: { id, name, email, role }, token }`
  - `400 Bad Request`: Missing/malformed fields
  - `401 Unauthorized`: Invalid email or password

---

## 2. Event Endpoints (Protected — JWT Required)

> **Note**: Register `/api/events/search` **before** `/api/events/:id` in Express routing so `"search"` is never matched as an `:id` parameter.

### `POST /api/events` (Admin Only)

Creates a new event.

- **Request Body**:
  ```json
  {
    "eventCode": "CONF-2026-01",
    "name": "Global TypeScript Summit",
    "venue": "Bengaluru Convention Center",
    "category": "conference",
    "dateTime": "2026-12-20T10:00:00.000Z",
    "ticketPrice": 1499.0,
    "seatsAvailable": 200
  }
  ```
- **Responses**:
  - `201 Created`: Created event object
  - `400 Bad Request`: Invalid fields (e.g., negative price, negative seats, invalid date)
  - `403 Forbidden`: Caller is not an `ADMIN`
  - `409 Conflict`: `eventCode` already exists

### `GET /api/events` (Authenticated User)

Returns all **upcoming** events (`dateTime > now`), ordered chronologically by `dateTime` ascending.

- **Responses**:
  - `200 OK`: `{ events: Event[] }`

### `GET /api/events/search` (Authenticated User)

Searches upcoming (or matching) events using optional query parameters:

| Query Param | Type | Description |
| :--- | :--- | :--- |
| `name` | string | Case-insensitive partial match on event name |
| `venue` | string | Case-insensitive partial match on venue |
| `category` | string | Exact/case-insensitive category match (e.g., `concert`, `conference`, `sports`, `theatre`) |
| `startDate` | ISO 8601 | Events on or after this timestamp |
| `endDate` | ISO 8601 | Events on or before this timestamp |
| `minPrice` | number | Events with `ticketPrice >= minPrice` |
| `maxPrice` | number | Events with `ticketPrice <= maxPrice` |

- **Responses**:
  - `200 OK`: `{ events: Event[] }`
  - `400 Bad Request`: Invalid date or numeric range (e.g., `minPrice > maxPrice`)

### `PUT /api/events/:id` (Admin Only)

Updates an existing event's details.

- **Request Body** (partial or full updatable fields):
  `{ eventCode?, name?, venue?, category?, dateTime?, ticketPrice?, seatsAvailable? }`
- **Responses**:
  - `200 OK`: Updated event object
  - `400 Bad Request`: Validation failure
  - `403 Forbidden`: Caller is not `ADMIN`
  - `404 Not Found`: Event does not exist
  - `409 Conflict`: Updated `eventCode` belongs to another event

### `DELETE /api/events/:id` (Admin Only)

Deletes an event.

- **Responses**:
  - `200 OK` or `204 No Content`: Event deleted
  - `403 Forbidden`: Caller is not `ADMIN`
  - `404 Not Found`: Event does not exist

---

## 3. Booking & Seat Management Endpoints (Protected — JWT Required)

### `POST /api/events/:id/book` (Authenticated User)

Books `tickets` for event `:id`.

- **Request Body**:
  ```json
  { "tickets": 2 }
  ```
- **Responses**:
  - `201 Created`:
    ```json
    {
      "booking": {
        "id": "...",
        "userId": "...",
        "eventId": "...",
        "tickets": 2,
        "totalPrice": 2998.0,
        "bookedAt": "2026-12-11T01:30:00.000Z",
        "status": "confirmed"
      }
    }
    ```
  - `400 Bad Request`: `tickets` is not a whole number `>= 1`, or event has already started/passed
  - `404 Not Found`: Event not found
  - `409 Conflict`: Requested `tickets` exceeds `seatsAvailable`

### `POST /api/events/:id/add-seats` (Admin Only)

Adds additional seats to an event.

- **Request Body**:
  ```json
  { "seats": 50 }
  ```
- **Responses**:
  - `200 OK`: Updated event with increased `seatsAvailable`
  - `400 Bad Request`: `seats` is not a whole number `>= 1`
  - `403 Forbidden`: Caller is not `ADMIN`
  - `404 Not Found`: Event not found

### `GET /api/bookings/me` (Authenticated User)

Returns all bookings belonging to the currently logged-in user (including associated event details for display on `"My Bookings"`).

- **Responses**:
  - `200 OK`: `{ bookings: BookingWithEvent[] }`

### `POST /api/bookings/:id/cancel` (Booking Owner Only)

Cancels a confirmed booking before the event starts and returns its tickets to `seatsAvailable`.

- **Responses**:
  - `200 OK`: Updated booking with `status: "cancelled"`
  - `400 Bad Request`: Event has already started, or booking is already cancelled
  - `403 Forbidden`: Logged-in user is not the owner of booking `:id`
  - `404 Not Found`: Booking not found

---

## 4. Standard Error Format

All error responses use a consistent structure:

```json
{
  "error": {
    "code": "INSUFFICIENT_SEATS",
    "message": "Requested 5 tickets, but only 2 seats are available."
  }
}
```
