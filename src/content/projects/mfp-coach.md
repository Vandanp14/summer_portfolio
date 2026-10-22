---
title: MFP Coach
claim: A local-first fitness coach that replaced a paid subscription and reads my Apple Watch.
tier: flagship
order: 2
year: '2026'
role: Solo build
surface: Local-first PWA · Apple Health ingestion · AI coaching
stack:
  - React
  - TypeScript
  - FastAPI
  - PostgreSQL
  - SQLAlchemy
  - Gemini API
  - Docker
metrics:
  - value: '44'
    label: API routes
  - value: '20'
    label: Relational tables
  - value: '82'
    label: Tests
  - value: '24'
    label: Health metrics normalized
coverSeed: 23
image: images/projects/mfp-coach.png
imageAlt: Mockup of the MFP Coach dashboard — the Apple Health ingestion pipeline, a readiness score of 88, and a 2,680 kcal adaptive TDEE beside the normalized schema.
summary: A self-hosted analytics pipeline and coaching layer over personal Apple Watch, nutrition, sleep, and workout data.
---

Every fitness app wants a subscription and a copy of your history. The numbers I
actually wanted — readiness, a real maintenance calorie estimate, whether I was
progressively overloading or just showing up — were either paywalled or averaged
into something useless.

## The pipeline

Apple Health does not have a server. iOS Shortcuts does. That mismatch is the whole
architecture: Shortcuts fires on a schedule, posts the day's payload, and a
self-hosted FastAPI service normalizes it.

Idempotency is the hard part of any health import. Shortcuts retries, exports
overlap, and a naive import double-counts your Tuesday. Every record is hashed with
SHA-256 and merged by timestamp, so replaying the same payload is a no-op instead of
a data-quality incident. Twenty-four metrics move through that path — activity,
sleep, body composition, nutrition, workouts — across twenty tables and forty-four
routes.

## The analysis

The coaching is deliberately not a language model. Readiness scoring, adaptive TDEE,
macro targets, weight forecasting, estimated 1RM, and progressive-overload detection
are deterministic functions with tests. Gemini 2.5 Flash sits on top, with
domain-scoped prompts, parallel generation, and per-day caching, to explain what the
numbers already decided.

That split is the design. A model that invents your maintenance calories is worse
than no model. A model that explains a number a tested function produced is useful
every morning.

## What broke

Export formats change without notice, and a single unlabeled column can quietly
poison weeks of history. The fix was to fail the import loudly rather than coerce
it, which is less convenient and considerably more honest.
