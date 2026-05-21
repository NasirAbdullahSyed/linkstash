# ANSWERS

## 1. How to run

**Prerequisites:** Node.js 18+ and npm installed.

```bash
git clone <repo-url>
cd linkstash
npm install
npm run dev
```

Open `http://localhost:3000`. No database server, no Docker, no `.env` file needed. SQLite creates the database file automatically on first run.

---

## 2. Stack choice

**Stack:** Next.js 16 (App Router), TypeScript, SQLite (better-sqlite3), Drizzle ORM, Tailwind CSS, cheerio.

**Why this stack:**

- **Next.js App Router** — Gives me API routes and the frontend in one project. No need for a separate backend. Server Components handle the rendering, API routes handle CRUD — single deployment unit.
- **SQLite + better-sqlite3** — Zero-infrastructure persistence. The database is a single file created automatically. The reviewer runs `npm install && npm run dev` and it just works — no PostgreSQL, no Docker, no connection strings.
- **Drizzle ORM** — Lightweight, type-safe, excellent SQLite support. Gives me typed queries without Prisma's heavy code generation step.
- **Tailwind CSS** — Rapid UI development with consistent design tokens. No context-switching between component files and CSS files.
- **cheerio** — Lightweight HTML parser for the metadata fetching feature. No headless browser dependency.

**What would have been a worse choice:**

PostgreSQL or any hosted database. It would require the reviewer to install and run a database server (or have Docker), configure connection strings, and run migrations — all unnecessary friction for a small persistent app. SQLite gives the same ACID guarantees for a single-user app with zero setup. Similarly, a CLI-only interface would have been a worse choice — it would undersell frontend capabilities and provide a less intuitive demonstration of the CRUD operations.

---

## 3. One real edge case

**File:** `src/lib/metadata.ts`, lines 23-91 (the `fetchLinkMetadata` function).

**Edge case:** Unreachable or broken URLs during metadata fetching.

When a user pastes a URL like `https://internal-company-tool.local/dashboard` or a domain that doesn't exist, the metadata fetch will fail with a network error (DNS failure, connection refused, SSL error, timeout, etc.).

**How it's handled:** The entire fetch logic is wrapped in a try/catch (line 88-91). If any error occurs — DNS failure, timeout (5-second limit via AbortController on line 30), SSL error, non-HTML response, or invalid URL — the function returns `{ title: null, description: null, favicon: null }` instead of throwing. The bookmark creation endpoint (`src/app/api/bookmarks/route.ts`) then falls back to saving the bookmark with just the raw URL as the title.

**Without this handling:** Any bookmark creation with a broken, internal, or slow URL would crash with an unhandled exception, returning a 500 error to the user. The user would be unable to save the bookmark at all, even though the URL itself is perfectly valid — just not publicly reachable.

---

## 4. AI usage

I used Claude (Anthropic) to help scaffold the initial project structure and generate boilerplate for the Drizzle schema and API route patterns. Specifically:

- **Project structure planning** — Asked for a recommended file layout for a Next.js + SQLite project. I adjusted the structure to flatten the components directory since the app is small enough that nested folders would be over-engineering.
- **Drizzle schema** — Used AI to generate the initial SQLite table schema. I changed the timestamp columns from `integer` (Unix epoch) to `text` with SQLite's `datetime('now')` default, because storing ISO strings is more readable when debugging the database directly, and SQLite doesn't have a native date type anyway.

All logic for metadata fetching, search/filter combining, edge case handling, and UI interactions were written by hand.

---

## 5. Honest gap

**Testing — there are no automated tests.**

The app has zero unit tests, zero integration tests, and zero end-to-end tests. I manually tested all CRUD operations, search, filtering, metadata fetching (with both valid and invalid URLs), and persistence across restarts, but none of that is captured in repeatable test scripts.

**With another day, I would:**

1. Add **Vitest** unit tests for `src/lib/metadata.ts` — testing with mocked `fetch` responses for valid HTML, empty HTML, non-HTML content types, network errors, and timeouts.
2. Add **API route integration tests** — testing each endpoint with edge cases (duplicate URLs, invalid IDs, empty bodies, SQL-injection-like inputs).
3. Add a basic **Playwright E2E test** — create a bookmark, verify it appears, edit it, delete it, verify persistence after page reload.

The metadata fetcher is the most critical piece to test since it handles external input and has the most failure modes.
