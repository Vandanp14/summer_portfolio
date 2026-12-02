---
title: TA Grading Automation
claim: Three hours of grading, reduced to fifteen minutes.
tier: flagship
order: 3
year: '2025'
role: Solo build
surface: CLI · course tooling
stack: [Python, Regex, HTML, Bash, Mutt]
metrics:
  - value: '3h → 15m'
    label: Grading time reduced
  - value: '60+'
    label: Submissions per run
  - value: '100%'
    label: Repeatable by any TA
repoUrl: https://github.com/Vandanp14/05-python-project-Vandanp14
coverSeed: 13
image: images/projects/grading-automation.png
imageAlt: Mockup of the TA grading automation — rubric checks running across submissions with a summary of flagged items.
summary: A grading and reporting pipeline for high-volume course assessments, built from modular object-oriented Python.
---

Grading sixty-plus submissions by hand took about three hours per assessment, and most of that time was mechanical: match a submission to a student, extract the fields, compute, format, send.

The pipeline parses submissions with regex into structured records, generates an HTML grade report, and distributes it with Bash and Mutt. Three hours became fifteen minutes. The design goal was repeatability rather than cleverness — a workflow that a different TA can run next semester without reading the source. Error handling is deliberately loud, because a silent grading bug is worse than a failed run.