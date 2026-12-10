---
name: ai-coauthor-git
description: >-
  Enforces the Event Ticket Booking Kata Git workflow, AI co-authorship commit
  trailers, README AI Usage tracking, and raw prompts/ archive compliance. Use
  whenever committing changes, updating documentation, or preparing submission.
---

# AI Co-Authorship & Git Policy

Follow every step below so the repository satisfies the kata's **Git & Version Control**, **AI Usage Policy**, and **Deliverables** requirements without risking rejection.

## 1. Commit Message Format

Whenever an AI tool assists with code, tests, refactoring, debugging, or documentation:

1. Use clear descriptive subject lines reflecting the TDD phase (`test(...)`, `feat(...)`, `refactor(...)`, `docs(...)`, `chore(...)`).
2. Add a brief body explaining what the AI assisted with and what you verified or wrote manually.
3. End the message with **exactly two empty lines** followed by the `Co-authored-by` trailer:

```text
feat(bookings): [GREEN] enforce atomic ticket reservation and price snapshot

Used Antigravity to draft the Prisma transaction wrapper and edge-case
tests, then verified concurrency guards and error status mappings.


Co-authored-by: Antigravity <AI@users.noreply.github.com>
```

## 2. Commit Cadence

- Commit frequently at each meaningful TDD milestone so `git log` clearly tells the Red-Green-Refactor story.
- Never squash away Red-Green-Refactor history before submission.
- Ensure the repository's very first commit is dated after receiving the kata assessment.

## 3. Prompt History Preservation (`prompts/`)

- Export or save **every** AI session used on this project into `prompts/` at the repository root (`.md`, `.json`, `.jsonl`, or `.txt`).
- **Never** summarize, paraphrase, convert, or edit the conversation content (only secrets, personal details, or local absolute paths may be redacted).

## 4. `README.md` Attribution & Submission Check

Before finalizing any milestone or release:

1. Update the `## My AI Usage` section in `README.md` with tools used, concrete tasks performed, and reflection.
2. Verify commit trailers:
   ```powershell
   git log --format="%h %s%n%b---" -n 10
   ```
3. For Git bundle submission (Option 2):
   ```powershell
   git bundle create <your-full-name>.bundle --all
   git bundle verify <your-full-name>.bundle
   ```
