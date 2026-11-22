---
name: digi
description: Answer questions about a Digiicampus (CollPoll) college portal — what's due this week, assignment details, attendance percentages and how many classes can still be missed, course materials/slides, grades, and agentic submissions. Use whenever the user asks about their college work, deadlines, submissions, attendance, marks, results, materials, notes, timetable-adjacent assignment load, or their student portal. Triggers: "digi", "digii", "what's due", "deadlines", "assignments", "did I submit", "my attendance", "how many classes can I bunk", "my marks", "results", "course materials", "slides", "notes", "what do I have this week", "college", "portal".
license: MIT
compatibility: [claude, claude-code, opencode, codex, cursor, gemini]
---

# digi (DigiMCP) — Digiicampus student portal interface

`digi` (aliased as `digii`) is an MCP server backed by the student's own session token. It reads
classes, courses, assignments, materials (lecture notes/slides), quizzes, feedback forms, attendance, and grades,
and provides agentic action tools for submitting assignments, attempting quizzes, filling feedback forms, and completing campus surveys.

Answer portal questions from `digi`'s tools, never from memory or guesses: the student's record changes weekly and fabricated deadlines or marks are worse than "I can't see that".

## Tool map — pick the one that matches the question

| The user asks | Call |
|---|---|
| "what's due", "what do I have this week", "anything overdue" | `due` (`within_hours: 24` for today, `168` for the week) |
| "list my assignments", "all assignments" | `assignments` |
| "what's the assignment", "the description/attachments", "did I submit", "what did I get on it" | `assignment` with the **name** |
| "course materials", "slides for physics", "lecture notes" | `materials` with the course / class name |
| "download material", "give me the link for notes" | `material` with the material id/name (returns signed link) |
| "which courses am I enrolled in", "my courses" | `courses` |
| "which classes am I in", "what's my class code for X" | `classes` |
| "my attendance", "how many can I bunk", "am I below 75" | `attendance` |
| "my marks", "my results", "how am I doing in Physics" | `grades` (pass a class name to narrow) |
| "search my assignments/courses for …" | `search` |
| "what questions are on the quiz" | `quiz_questions` with the quiz name |
| "pending feedback forms", "surveys to fill" | `feedback_forms` |
| "submit assignment", "turn in my lab report" | `submit_assignment` (optional `dry_run: true` to preview) |
| "submit quiz answers", "attempt the quiz" | `submit_quiz` (optional `dry_run: true` to preview) |
| "fill faculty feedback", "course evaluation" | `fill_feedback` (optional `dry_run: true` to preview) |
| "submit campus form", "fill survey" | `fill_form` (optional `dry_run: true` to preview) |
| anything looks broken, or the first call in a session | `account` |

You rarely need ids: pass **class / course names** ("Physics", "DSA", "25CS201") and `digi` resolves them. Pass **assignment names** the same way.

## Write Operations & Optional Dry-Run Preview

Action tools (`submit_assignment`, `submit_quiz`, `fill_feedback`, `fill_form`) perform live portal submissions by default. Pass `dry_run: true` whenever you want to inspect the validated parameters and preview the exact payload before dispatching to the portal. Every action is recorded in the audit journal (`~/.local/share/digimcp`).

## Rules that make the answers right

1. **Times are RFC 3339 in the college timezone.** Quote them with the day name and local time ("Friday 14 Nov, 23:59 IST"), never a raw ISO string. Use `hoursUntilDue` for urgency: negative = overdue, < 24 = today/tomorrow.
2. **`due` merges assignments and quizzes**, sorted by deadline, with `kind` on each row. Report them together; the user thinks in "what's coming up".
3. **Overdue items stay in `due` by default.** If the user asks what's next, separate "overdue and still open" from "upcoming" — both matter.
4. **Attendance maths is digi's, the threshold is the college's.** `bunksLeft` and `bunksNeeded` assume 75%. If the college uses a different minimum, say so and recompute from `present`/`total` rather than trusting the field.
5. **`grades` marks unpublished marks honestly** (`published: false`). Never infer a grade from an assignment score unless the user asks for a projection, and label it as one.
6. **Attachments and material downloads are signed links that expire in about an hour.** If a user revisits a link later, call `assignment` or `material` again for a fresh one.

## Setup — do it yourself, don't make the student read a manual

If a tool returns "No token found" or "Session expired":

1. Say one line: "`digi` needs your portal session — it takes a moment."
2. Ask for exactly one thing: the `user` cookie value from the portal (DevTools → Application → Cookies → their portal host → `user`, starts with `eyJ`). Offer the alternative: `digi login --portal <host>` walks them through it, or `digi login --manual`.
3. Save it with `digi login --portal <host> --token <value>` (it validates the JWT, derives the portal origin, and saves it securely under `~/.config/digimcp`), then run `digi doctor`.
4. Re-run the tool they actually wanted before replying.

Sessions expire (usually weeks). If `account` reports `daysLeft <= 0`, say the token lapsed and ask for a fresh one — the portal invalidates old cookies on re-login.

CLI diagnostics:

- `digi doctor`: verify credentials, portal reachability, and configuration.
- `digi dashboard`: student identity, session status, and capabilities.
- `digi setup`: register digi MCP server across agents.
