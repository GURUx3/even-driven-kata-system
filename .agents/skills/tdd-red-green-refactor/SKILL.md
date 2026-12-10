---
name: tdd-red-green-refactor
description: >-
  Enforces strict Test-Driven Development (Red-Green-Refactor) for every backend
  and frontend feature in this kata. Use before writing any test, service,
  controller, repository, or React component.
---

# TDD Red-Green-Refactor Workflow

This kata is evaluated on visible Red-Green-Refactor discipline in Git history, high test coverage, and meaningful edge-case tests.

## Mandatory Cycle

1. **Select One Vertical Slice**:
   - Pick the smallest uncompleted behavior from `docs/TDD_ROADMAP.md` (for example, rejecting duplicate `eventCode` on creation).
2. **RED — Write a Failing Test First**:
   - Create or extend the test file (`*.test.ts` / `*.spec.ts` / `*.test.tsx`) before touching production files.
   - Run the test runner and confirm the new test fails for the expected assertion or missing symbol.
   - Commit the failing test when working in explicit Red-Green-Refactor commit cadence:
     `test(<scope>): [RED] <expected behavior>`
3. **GREEN — Minimal Passing Implementation**:
   - Write only the production code required to satisfy the failing test cleanly.
   - Re-run the test suite and verify all tests pass.
   - Commit the implementation:
     `feat(<scope>): [GREEN] <implemented behavior>`
4. **REFACTOR — Improve Without Changing Behavior**:
   - Extract shared helpers, tighten types, eliminate duplication, and verify SOLID boundaries.
   - Re-run the full test suite and coverage check; confirm zero regressions.
   - Commit if meaningful structure changed:
     `refactor(<scope>): [REFACTOR] <cleanup description>`

## Test Pyramid Guidelines

- **Domain / Service Unit Tests**: Test every business rule, boundary value (`0`, `-1`, `1.5`, `seatsAvailable + 1`, exact `seatsAvailable`), and state transition using fast repository fakes.
- **API Integration Tests**: Test HTTP status codes, JWT auth, Admin RBAC, validation errors, and real SQLite/PostgreSQL persistence via Supertest against a clean test database.
- **Frontend Tests**: Test form validation, disabled states (sold-out / past events), booking modal interactions, cancellation flow, and Admin UI visibility via React Testing Library.

## Verification Checklist

- [ ] Test existed and failed before production code was written.
- [ ] All tests pass after the final edit (no `.only` or `.skip`).
- [ ] Coverage report generated and recorded before final submission.
