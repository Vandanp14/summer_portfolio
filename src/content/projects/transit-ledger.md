---
title: Transit Ledger
claim: A finance PWA where the money math is exact, down to the cent.
tier: flagship
order: 3
year: '2026'
role: Solo build
surface: PWA · double-entry ledger · group expenses
stack:
  - Next.js
  - React
  - TypeScript
  - PostgreSQL
  - Prisma
  - Tailwind CSS
  - Gemini API
metrics:
  - value: '11'
    label: Relational models
  - value: '102'
    label: Passing tests
  - value: '$0'
    label: Subscription cost
  - value: '20'
    label: Expenses per dictation batch
coverSeed: 37
summary: A personal finance platform built for a summer in New York, with atomic reconciliation and an exact group-expense engine.
---

Rent, a commute, groceries, and the slow realization that a summer internship is a
financial experiment. Existing apps wanted a subscription to answer questions about
my own spending.

## The ledger

Every balance change is transactional. Atomic reconciliation means there is no state
where the ledger and the balances disagree, and soft deletion means a deleted
transaction does not silently rewrite three months of history. Rule-based
categorization, monthly budget overrides, multi-parameter filtering, and
deterministic cash-flow and safe-to-spend calculations sit on top.

## Splitting money is harder than adding it

Group expenses support equal, custom, and percentage splits. Dividing $10 three ways
produces 3.33, 3.33, 3.34 — and someone has to get the extra cent, consistently,
every time, or the books drift by a dollar over a summer. Remainder allocation is
cent-level and deterministic, and partial settlements are tracked separately from
the original debt.

## Typing instead of tapping

Dictation turns natural language into a batch of up to twenty expenses. Gemini
structured-output parsing, schema validation, a category allowlist, and a single
atomic write. Anything that fails validation is rejected as a batch rather than
half-applied.

Sessions are HMAC-signed and HTTP-only, password comparison is timing-safe, and login
is rate limited. A hundred and two tests cover the ledger, the splits, the auth
surface, and the importer.
