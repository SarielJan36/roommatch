# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working in this repository.

## The project

**RoomMatch** is the course project for "בניית מערכות מבוססות WEB" at Ben-Gurion University, built by two students. It is a web app that matches students in Be'er Sheva who look for flatmates. Each user fills a questionnaire (budget, neighbourhoods, move-in date, 8 living habits and how much each one matters). The server filters out who can't fit, computes a mutual match score from 0 to 100, explains it in words, and suggests groups of three. Contact details are revealed only when both sides click "רוצה להכיר".

The project comes in parts. **Part A (the spec, אפיון) is written.** Later parts build the app with a client, a server and a database.

The pair first considered an expense-splitting app (חוצים / FairShare). It was dropped because Splitwise and Tricount already cover it. That earlier spec lives in `C:\Users\arhtk\code\hotzim` and is not part of this project.

## Talking to the maintainer

The maintainer is a student and writes in Hebrew. Reply in Hebrew unless asked otherwise.

- The maintainers will have to **explain every decision and every line of code** to the course staff, AI-assisted parts included. Prefer the solution they can explain over the clever one, and say why a choice was made. After building a part, write a short Hebrew explanation of what each file does.
- Text that goes into a submission must **not read as AI-written**: plain sentences, no slogans, no "את/ה"-style slashes, few dashes. UI copy is gender-neutral too, which is why the button says "רוצה להכיר" and not "מעוניין/ת".
- Commit only when asked.

## Layout

- `conversation.md`: running log of the work with Claude, in Hebrew. It feeds spec section 6. Append to it; don't rewrite earlier entries.
- `part-a/assignment-part-a.pdf`: the assignment for part A.
- `part-a/private/` (git-ignored, local only): the partner's original spec, and `spec-with-names.pdf`, the copy with both names and ID numbers on the cover that actually gets submitted. **The repository is public, so names and ID numbers must never be committed.** The public cover has no names row at all. To make the submission copy, add a "מגישים" row with both names and IDs to the cover table in a temporary copy of `spec.html`, export it into `part-a/private/`, and don't commit that copy.
- `part-a/spec.html`: the source of the spec. Edit this, never the PDF.
- `part-a/spec.pdf`: the submitted file, exported from `spec.html`.

## Exporting the spec to PDF

```powershell
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$dir = "C:\Users\arhtk\code\roommatch\part-a"
Start-Process $edge -ArgumentList "--headless=new","--disable-gpu","--no-pdf-header-footer","--virtual-time-budget=8000","--print-to-pdf=`"$dir\spec.pdf`"","`"file:///$($dir -replace '\\','/')/spec.html`"" -Wait
```

Fonts come from Google Fonts, so it needs a network connection. After each export, render the pages to images and look at them: check for headings stranded at the bottom of a page, reversed mixed Hebrew and English text, and that the table of contents page numbers on the cover still match.

## Decisions already taken in the spec

Keep later parts consistent with these, or log the change and its reason in `conversation.md`.

- **Five pages:** ① כניסה והרשמה `/login`, ② שאלון פרופיל `/profile/edit` (4 steps: עליי, הדירה, הרגלים, מה חשוב לי), ③ ההתאמות שלי `/matches` (the core service), ④ פרופיל מועמד `/users/:id`, ⑤ התאמות הדדיות `/mutual`.
- **Hard filter** (in the SQL query): active complete profile, overlapping budgets, at least one shared neighbourhood, move-in dates within 45 days, gender preference fits both ways, no block between them. Then any habit marked "חובה" by either side must match.
- **Score:** per habit similarity 0..1 (1–5 scale: 1 − diff/4; choice: 1 if equal else 0), weighted by the user's importance (לא חשוב 0, קצת 1, חשוב 3). One-way score = Σw·sim / Σw. Mutual = 100 · √(A→B · B→A), a geometric mean. At least 3 habits must have non-zero importance, which also prevents division by zero.
- **Explanation:** the 3 habits contributing most become "שתיכן…/שניכם…" sentences; the important habit with the lowest similarity becomes "שימו לב".
- **Groups:** among the top 15 candidates, every trio where all pairs match and budget and neighbourhood are shared by all three; group score = the lowest pair score; return the best 3.
- **Results:** only scores above 40, 20 per page, cached in `match_scores`. Labels: 80+ גבוהה, 60–79 טובה, 40–59 חלקית.
- **Worked example:** Noa and Maya: Noa→Maya 0.84, Maya→Noa 0.79, match 81. Group Noa, Maya, Shira: 81, 77, 74, so 74. If you change one number, change the scenario, the formula table and the wireframes together.
- **Contact:** mutual interest only. Phone and last name are never sent before a mutual match (403); a blocked profile returns 404. Limit of 30 interests a day.
- **Out of scope for now:** in-app chat, apartment listings, student email verification, email notifications. Stale profiles (45 days) get a "עדיין בחיפוש?" prompt on next login, not an email.
- **Tables:** `users`, `profiles`, `traits`, `profile_traits`, `neighborhoods`, `profile_neighborhoods`, `interests`, `blocks`, `reports`, `match_scores`.
- **Stack:** HTML, CSS and JavaScript on the client; Node.js with Express; MySQL or PostgreSQL. Adjust to what the course teaches.
- **UI:** values אמינות, חום, שקיפות. Indigo `#4338CA` primary, Coral `#F97316` for the interest action, green `#15803D` high match, amber `#B45309` "שימו לב", red `#B91C1C` form errors only. Fonts Heebo (headings, scores) and Assistant (body). Mobile-first, breakpoints 768px and 1024px.
