---
title: Fanatics
claim: Product Builder's first API — and the first AI assistant wired into non-GitHub data.
tier: flagship
order: 1
year: '2026'
role: Software Engineering Intern
surface: Internal developer platform · distributed product configuration
stack:
  - Elixir
  - Phoenix
  - LiveView
  - AWS Bedrock AgentCore
  - RabbitMQ
  - PostgreSQL
  - Ecto
metrics:
  - value: '5'
    label: REST tool endpoints
  - value: '82,000'
    label: Records on staging
  - value: '37 ms'
    label: Worst-case query
  - value: '86'
    label: Passing tool tests
coverSeed: 11
image: images/projects/fanatics.png
imageAlt: Mockup of the Fanatics Product Builder API dashboard — worst-case query latency, staging records processed, and the Bedrock copilot flow beside the platform architecture.
summary: Designed and shipped the API and AI assistant layer that let internal teams query product configuration in plain English.
---

The platform configured trading cards for global manufacturing. Everything in it
worked, and everything in it required a person: to answer a question about a card
specification, someone opened the app and looked.

Product Builder had no API. That single absence kept it out of every automation,
every assistant, and every internal tool that expected to call something.

## What I built

Five read-only REST endpoints, with OpenAPI 3.0 generated dynamically from the
router rather than maintained by hand. That matters more than it sounds: MCP tool
discovery reads the spec at runtime, so a hand-written document drifts out of date
and the assistant silently loses capabilities. Generation made the spec a
consequence of the code instead of a second codebase.

On top of that, an end-to-end copilot path — Slack into an internal message router,
into an Elixir runtime on AWS Bedrock AgentCore, into the Phoenix API. Plain-English
question in, structured answer out, no client changes.

## The constraint that shaped everything

Reads only, guaranteed. Not by convention, not by code review — by a repository
restricted to Ecto read operations at compile time. Any write attempt fails the
build. An assistant that can only read cannot corrupt a manufacturing
configuration, and the compiler, not a policy document, is what enforces it.

Authentication ran through a hand-rolled AWS Signature V4 implementation in pure
Elixir: signed IAM calls to Bedrock and CloudWatch over IMDSv2, without pulling in
heavy SDK dependencies for a service whose entire surface is a few signed requests.

## What I would do differently

The dual-identifier query engine that recovered 36.5% of under-reported card data
started as a cleanup task and became the most delicate part of the system. It works
because it unifies legacy ULIDs, modern UUIDs, and roster entities server-side. Given
another pass, I would have built its tests before its first version rather than
alongside the second.

Validation at scale came in at 82,000 records and a 37 ms worst case on staging, with
no tuning required. That number is the one I trust most, because it was the one that
could have failed loudly.
