---
title: Event RSVP Tracker
claim: Five hundred RSVPs without a spreadsheet breaking.
tier: supporting
order: 14
year: '2025'
role: Solo build
surface: React · Google Workspace
stack: [React, Google Apps Script, Google Sheets API]
metrics: []
coverSeed: 41
summary: An RSVP application that synchronizes a React interface with spreadsheet-backed data in real time.
---

The organizing team already lived in a spreadsheet, and asking them to abandon it
was not a real option. So the app treated the sheet as the database: Google Apps
Script and the Sheets API sync submissions in real time, and the React interface
handles more than five hundred responses without anyone reconciling rows by hand.

Client-side validation and explicit error handling cut manual corrections by 40%,
which matters more than it sounds when the person fixing mistakes is not technical.
Backend caching kept the interface responsive during the traffic spike that follows
an announcement.
