---
title: Full-Stack Transit Tracker
claim: Live campus bus data for seven thousand students.
tier: flagship
order: 1
year: '2025'
role: Team lead, four engineers
surface: Web · campus transit
stack: [React, Flask, MySQL, REST APIs, CI/CD]
metrics:
  - value: '7,000+'
    label: Students served
  - value: '< 2s'
    label: API response time
  - value: '99.9%'
    label: Uptime on staging
repoUrl: https://github.com/Vandanp14/Centro-Bus-Predictor
coverSeed: 7
image: images/projects/transit-tracker.png
imageAlt: Mockup of the Centro Transit tracker — three campus routes with live arrival minutes beside a GPS map showing vehicle 4102 on route 11.
summary: A full-stack transit application integrating live Centro data, led across a four-person Agile team.
---

Centro publishes bus positions; the campus had no usable way to read them in the moment that mattered — standing at a stop, deciding whether to wait.

Flask APIs poll, normalize, and cache the feed in MySQL so a burst of students at one stop does not turn into a burst of upstream requests. The React frontend keeps components reusable and keyboard-accessible. I led the four-person team, ran sprints in Jira, reviewed the code, and shipped it to a university-hosted Raspberry Pi behind a CI/CD pipeline. The interesting constraint was never the UI; it was making a third-party feed behave predictably on hardware with the thermal budget of a phone.