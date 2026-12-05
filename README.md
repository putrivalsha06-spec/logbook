# LogBook (Dashboard Pekerjaan Operasional)

Operational dashboard for tracking policy and team tasks, assigning Persons In Charge (PICs), logging progress/instructions, and preparing manual follow-up email drafts to head office.

Rebuilt from the single-file `index.html` prototype into a modular **Next.js 15** static-export application while keeping browser-only persistence (`localStorage` + `config.json`) so it runs cleanly on Vercel, GitHub Pages, or any static web server with zero backend setup.

## Features

- **Operational Dashboard & Category Views**: Track tasks across 6 operational categories (`In Proses`, `Out Proses`, `Surrender Polis`, `Follow-up Kantor Pusat`, `Pending SKD`, `Pending Finansial`) and 3 statuses (`Berjalan`, `Tertunda`, `Selesai`).
- **Task, PIC, & History CRUD with Confirmed Deletion**:
  - Create, edit, and delete tasks (cascade-deleting linked history events).
  - Manage team PICs with unique email validation and a sole-PIC deletion guard (prevents deleting a PIC who is the only assignee on active tasks).
  - Log `Progres`, `Instruksi`, and `Follow-up` updates, and delete erroneous history entries with confirmation (deleting a `Progres` entry recalculates `status`, `progress`, `progress_date`, and `finish` automatically from remaining history).
- **Email Draft Builder**: Generates `mailto:` drafts with task key (`AK-XXX`), category, status, progress, and pre-filled default `headOfficeEmail`.
- **Search, Filters, Pagination, & CSV Export**: Search by title, task key, or PIC name; filter by category/status; paginate (`6`, `10`, `25` rows); and export UTF-8 CSV (including `Deskripsi` and formula-injection neutralization).
- **Data Portability & Safe Deep-Links**:
  - Export full `config.json` snapshots, import validated `config.json` backups, or reset browser overrides back to server `config.json`.
  - Syncs edits across open browser tabs via `storage` events.
  - Supports `?tugas=<id>` deep-links without hiding the workspace if the ID is missing.

## Tech Stack

- **Framework**: Next.js 15 (App Router, `output: 'export'`), React 19, TypeScript 5
- **Styling & Assets**: Tailwind CSS v4, Lucide React icons, local `DM Sans` (`woff2`) and PNG brand icon (no external CDN calls)
- **Testing**: Vitest (domain service & storage unit tests) and Playwright (end-to-end tests against the exported `out/` bundle)

## Project Structure

```text
.
├── .github/workflows/static.yml   # PR checks + GitHub Pages ./out deploy
├── public/
│   ├── config.json                # Initial categories, statuses, PICs, tasks, events
│   ├── fonts/dm-sans.woff2        # Self-hosted DM Sans font
│   └── logo.png                   # Brand mark
├── src/
│   ├── app/                       # Root layout, global CSS tokens, page entry
│   ├── components/                # Sidebar, StatsCards, TaskTable, dialogs, views
│   ├── lib/
│   │   ├── services/              # Pure domain validation, CRUD, recalculation, CSV
│   │   ├── storage/               # localStorage + config.json load/export/import/reset
│   │   └── ui/                    # Category icon & badge class mappings
│   └── types/logbook.ts           # Shared TypeScript interfaces
├── e2e/
│   ├── logbook.spec.ts            # Playwright browser tests
│   └── static-server.mjs          # Zero-dependency static server for testing out/
├── Konteks LogBook.pdf            # Original project context document
├── .env.example                   # Optional NEXT_PUBLIC_BASE_PATH configuration
└── next.config.ts                 # Static export + optional subpath basePath
```

## Quick Start

Requirements: Node.js 20+ (tested on Node 24) and npm.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Verification Commands

```bash
npm run typecheck    # TypeScript strict check (tsc --noEmit)
npm test             # Vitest unit tests (service + storage layers)
npm run build        # Static export build to out/
npm run test:e2e     # Playwright Chrome tests serving out/ on port 4173
```

## Deployment & Storage Notes

- **Root deployment (Vercel / Netlify / Nginx)**: Leave `NEXT_PUBLIC_BASE_PATH` unset (`""`), run `npm run build`, and publish `out/`.
- **Subpath deployment (GitHub Pages `/logbook`)**: Build with `NEXT_PUBLIC_BASE_PATH=/logbook npm run build` (automated in `.github/workflows/static.yml`).
- **Browser-only persistence**: Changes are saved in the current browser's `localStorage` (`logbook-v1`). Each browser keeps its own copy until exported/imported via **Pengaturan & Data -> Ekspor/Impor `config.json`**. Do not store confidential client records in a public `public/config.json`.
