# GEMINI.md — Antigravity Co-Worker Workflow Guide

This file configures how Antigravity operates as your AI co-worker in `d:\even-driven-kata-system`.

## Active Project Skills

Load and follow the specialized skills in `.agents/skills/` whenever working on their corresponding area:

| Skill | When to Activate |
| :--- | :--- |
| `tdd-red-green-refactor` | Before writing any backend or frontend feature, test, or bugfix |
| `event-booking-domain` | When designing schemas, endpoints, validation, auth, or business rules |
| `clean-architecture-kata` | When creating modules, layering dependencies, or reviewing SOLID compliance |
| `ai-coauthor-git` | When staging, committing, updating `My AI Usage`, or archiving `prompts/` |

## Co-Worker Operating Protocol

1. **Plan & Confirm Scope**: Verify the target slice in `docs/TDD_ROADMAP.md` before modifying files.
2. **Test First**: Write the failing test (`RED`), run the test runner to observe the failure, implement the minimal code (`GREEN`), re-run tests, and then refactor (`REFACTOR`).
3. **Verify Before Claiming**: Never report tests as passing without executing the test suite after the final edit and observing the full output.
4. **Git Discipline**: Commit frequently at meaningful Red/Green/Refactor boundaries using `.gitmessage` conventions and include the `Co-authored-by:` trailer separated by **two blank lines**.
5. **No Plagiarism / Fresh Repo**: Write all code cleanly from scratch inside this repository; never copy external kata solutions.
