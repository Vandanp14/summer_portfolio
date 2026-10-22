---
title: MINT Game Hub
claim: Five games, deterministic dailies, and WebGL that knows when to give up.
tier: flagship
order: 4
year: '2026'
role: Solo build
surface: Web · daily games · progressive 3D
stack:
  - Next.js
  - React
  - TypeScript
  - Three.js
  - React Three Fiber
  - GSAP
metrics:
  - value: '5'
    label: Playable games
  - value: '122'
    label: Unit tests
  - value: '32'
    label: Days of vocabulary rotation
  - value: '1'
    label: Intern team with no engineering support
repoUrl: https://github.com/Vandanp14
liveUrl: https://gamehub-eight-topaz.vercel.app/
coverSeed: 53
summary: An educational trading-card game platform built independently for an intern team and demoed to executives.
---

The hobby immersion program needed something interactive and nobody was assigned to
build it. Five games — 2048, Hangman, Crossword, Memory Matching, Higher/Lower — on
Next.js App Router, built around a working day job.

## Deterministic dailies

A daily puzzle is a promise: everyone gets the same board, and the board is not
repeatable tomorrow. That means seeded pseudorandom generation, not `Math.random()`.
2048 keeps its RNG state so a refresh resumes the same game. Higher/Lower runs a
twelve-question tour with no repeats drawn from a ninety-six-term vocabulary that
rotates three terms a day for thirty-two days without collision.

Getting that wrong is invisible in development and obvious to every user on day two.

## 3D as an enhancement, never a requirement

Three.js and React Three Fiber islands load lazily, render at adaptive resolution,
recover from WebGL context loss, and fall back to SVG. Reduced-motion preferences
disable the motion pass entirely, and the games remain fully playable when WebGL
never initializes.

## What I learned

Building alone for a team with no technical support changes your priorities. There is
no one to debug it later, so the algorithms carry unit tests — 2048 tile merging,
greedy crossword generation, Fisher–Yates shuffling, immutable Hangman scoring — and
the failure modes are handled rather than documented.
