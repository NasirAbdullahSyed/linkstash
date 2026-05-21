# LinkStash — Personal Bookmark Manager

A clean, fast bookmark manager that auto-fetches link metadata (title, description, favicon) so you never lose context on saved links.

Built with **Next.js 16**, **TypeScript**, **SQLite** (via better-sqlite3), and **Drizzle ORM**.

## Quick Start

**Prerequisites:** Node.js 18+ and npm

```bash
git clone <repo-url>
cd linkstash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — that's it. No database setup, no Docker, no environment variables.

## What It Does

- **Paste a URL** → auto-fetches the page title, description, and favicon
- **Tag and organize** your bookmarks with comma-separated tags
- **Star favorites** for quick access
- **Search** across titles, descriptions, URLs, and tags
- **Filter** by tag or starred status
- **Edit and delete** with confirmation modals
- **Persistence** — data stored in SQLite, survives restarts

## How It Works

Data is stored in a local SQLite file (`data/linkstash.db`), created automatically on first run. No external database server needed.

The "beyond CRUD" feature is **auto metadata fetching**: when you paste a URL, the app fetches the HTML, parses out `<title>`, `<meta description>`, and the favicon using cheerio, and pre-fills the bookmark form. If the URL is unreachable, it gracefully falls back to just saving the raw URL.

## Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Database | SQLite (better-sqlite3) |
| ORM | Drizzle ORM |
| Styling | Tailwind CSS v4 |
| Metadata | cheerio (HTML parsing) |
