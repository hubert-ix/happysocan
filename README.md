# SOCAN Stats

Personal app for analysing SOCAN royalty statements (detailed CSV export).
SvelteKit 3 + Svelte 5 (plain JavaScript, no Tailwind) + Supabase.

## Setup

1. **Supabase project**: create one (or use an existing one).
2. **Database**: run `supabase/migrations/20261206000000_socan_stats.sql`
   (SQL editor, or `supabase db push` with the CLI). It creates the tables, RLS policies,
   the stats functions and a private `statements` storage bucket.
3. **User**: in Supabase → Authentication → Users, click *Add user* and create your
   email/password login. There is no sign-up page on purpose.
   You may also want to turn off "Allow new users to sign up" in Auth settings.
4. **Environment**: copy `.env.example` to `.env` and fill in the project URL and the
   publishable (anon) key from Project Settings → API.
5. `npm install` then `npm run dev`.

For deployment, swap `@sveltejs/adapter-auto` for the adapter you use (e.g. adapter-vercel)
in `vite.config.js`.

## How it works

- **Upload** (`/upload`): one or more CSV files. Each file is parsed on the server
  (`src/lib/server/parse-statement.js`), checked for duplicates by `PaymentRunCode`,
  stored in Supabase Storage, then its lines are inserted. A failed import is rolled back.
- **Work matching** (`src/lib/server/import-statement.js`): ISWC first, then SOCAN work
  number, then normalised title. Identifiers found later fill the gaps on existing works.
- **Clean-up on import**: `1900-01-01` dates → null; categories lose their numeric prefix
  (`21 - Television` → `Television`); territory `CA` → `CANADA`; shows `THE BALDWINS` and
  `BALDWINS` merge. The full original row is kept in `royalty_lines.raw`.
- **Stats** come from two SQL functions (RLS applies):
  - `royalty_breakdown(p_dim, p_statement_id?, p_work_id?)`: totals by
    work / statement / society / territory / category / media_source / show / usage_type /
    distribution_type / role.
  - `royalty_by_statement(p_dim, p_work_id?)`: the same split per statement, for charts over time.

## Pages

- `/`: dashboard across all statements (totals, earnings per statement split
  foreign/domestic, all-time breakdowns)
- `/statements`, `/statements/[id]`: list; per-statement stats, filterable line table,
  download original CSV, delete
- `/works`, `/works/[id]`: every work with lifetime totals; per-work history and breakdowns

## Notes on SvelteKit 3

- Env vars are declared in `src/env.js` and imported from `$app/env/public`.
- The `#lib/...` import alias (package.json `imports`) replaces `$lib`.
