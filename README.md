# Chef Portfolio

A premium portfolio website for a private chef, with a private dashboard (`/admin`) that lets a non-technical owner change **everything** the public site shows — text, photos and video, colours, fonts, page sections, menus, experiences, gallery, reviews, press, FAQs, contact details, SEO and navigation.

The sample content is for a made-up chef ("Elias Moreau"). It lives in `content/seed-content.json` and is loaded by `npm run db:seed`.

## Stack

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Cache Components), React 19, TypeScript |
| Styling | Tailwind CSS 4, theme driven by CSS variables read from the database |
| Database | PostgreSQL via Prisma 7 (`@prisma/adapter-pg`), client generated to `lib/generated/prisma` |
| Media | Cloudinary (signed direct upload) — local `/public/uploads` fallback when Cloudinary isn't configured |
| Auth | Own email + password (bcrypt cost 12), `jose` signed cookie, `proxy.ts` guard **and** `requireAdmin()` inside every action / route handler |
| UI | `motion`, `sonner`, `@dnd-kit`, `react-colorful`, `yet-another-react-lightbox`, `react-hook-form` + `zod` |
| Email | Resend (optional) for new-inquiry alerts |

## Quick start

You need Node 20+ and a PostgreSQL database. Pick **one** of the three ways below.

```bash
npm install
cp .env.example .env     # then edit .env (see the table below)
```

**A. Docker**

```bash
docker compose up -d     # Postgres on localhost:5432 (user/password/db: chef / chef / chef_portfolio)
```

**B. No Docker — embedded Postgres (what this repo was built with)**

```bash
npm run db:local         # leave running; Postgres on localhost:5433, data in .local-db/ (git-ignored)
```

Set `DATABASE_URL="postgresql://chef:chef@localhost:5433/chef_portfolio"` in `.env` (the script prints the exact URL). Override the port with `LOCAL_DB_PORT`.

**C. Neon (or any hosted Postgres)** — paste its connection string into `DATABASE_URL`.

Then, in another terminal:

```bash
npm run db:migrate       # create the tables
npm run db:seed          # sample content + first owner account (safe to run again, never duplicates)
npm run dev              # http://localhost:3000
```

Log in at <http://localhost:3000/admin/login> with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env` (default `admin@example.com` / `ChangeMe-2026!`). **Change the password straight away** under *Account*.

## Environment variables

| Variable | Required | What it is |
| --- | --- | --- |
| `DATABASE_URL` | yes | PostgreSQL connection string. Read by `prisma.config.ts` and `lib/prisma.ts`. |
| `AUTH_SECRET` | **yes in production** | Long random string that signs the admin cookie. `openssl rand -base64 32`. The app refuses to start in production without it (`instrumentation.ts`). In development a fixed fallback is used. |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | for seeding | The first owner account, created by `db:seed` if no admin exists. |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER` | in production | Media storage. Leave empty in dev to store uploads in `public/uploads`. |
| `RESEND_API_KEY`, `INQUIRY_FROM_EMAIL`, `INQUIRY_NOTIFY_EMAIL` | optional | Email alert for each new inquiry. Without a key, inquiries are still saved and shown in the dashboard. |
| `NEXT_PUBLIC_SITE_URL` | yes in production | Public address, e.g. `https://elias.example`. Used for canonical links, sitemap, share images. |

## npm scripts

| Script | What it does |
| --- | --- |
| `dev` / `build` / `start` | Standard Next.js. `build` also runs `prisma generate`. |
| `typecheck`, `lint` | `tsc --noEmit`, ESLint. |
| `db:local` | Embedded Postgres for machines without Docker. |
| `db:migrate` | `prisma migrate dev` (creates a migration when the schema changes). |
| `db:deploy` | `prisma migrate deploy` (production). |
| `db:seed` | Loads `content/seed-content.json`. Idempotent — run it twice and nothing is duplicated. `npm run db:seed -- --force` rewrites the seeded content to its original values. |
| `db:reset` | Drops everything and re-migrates. **Destroys data.** |
| `db:studio` | Prisma Studio. |
| `admin:create` | Creates (or updates) a dashboard user. Asks questions, or `npm run admin:create -- --from-env`, or `-- --email a@b.com --name "Name" --password "…" --role OWNER`. |
| `admin:reset-password` | `npm run admin:reset-password -- --email a@b.com [--password …]` — for a locked-out owner. |
| `media:placeholders` | Re-downloads the placeholder photos/video listed in `public/placeholder/CREDITS.md`. |

## Project structure

```
app/
  (site)/            public website (its own root layout: theme <style> from the DB, header, footer)
  admin/             dashboard (its own root layout with a fixed, readable theme; noindex)
    (auth)/login     sign-in page
    (panel)/…        every dashboard screen, behind requirePageAdmin()
  api/admin/         upload + media-library route handlers (requireAdmin() inside)
components/
  site/              header, footer, cards, lightbox, contact form, PageView, SectionRenderer…
  sections/<type>/   one folder per page-section type: schema.ts, View.tsx, Fields.tsx
  admin/             dashboard screens and managers
  ui/                shared primitives (custom Select, Dialog, SidePanel, SortableList, ColorField, MediaPicker…)
lib/                 data getters (cached), theme engine, auth, storage, validators, helpers
server/actions/      every dashboard write (adminAction → zod → Prisma → AuditLog → revalidate)
prisma/              schema, migrations, seed
scripts/             CLI helpers (local DB, create admin, reset password, placeholders)
content/             seed-content.json
docs/HANDOVER.md     plain-English guide for the site owner
DECISIONS.md         every choice the brief did not make for us
```

### How content flows

* Public pages read from the database through functions in `lib/data.ts`. Each is wrapped in `"use cache"` with a `cacheTag` (`lib/cache-tags.ts`), so pages are served from cache.
* Every dashboard save goes through `adminAction()` in `server/actions/_helpers.ts`: `requireAdmin()` → zod → handler (Prisma) → `AuditLog` → `invalidate(tags)` → result shown as a toast. Invalidating a tag makes the public site show the change at once.
* The theme (colours, fonts, corners, buttons, animations) is one `Theme` row. `lib/theme.ts` turns it into CSS variables printed in the public root layout, so nothing about colours or fonts is hard-coded in components.

## Adding a new section type

Page sections are the building blocks of every page (Hero, Intro, Dishes rail, Gallery preview…).

1. Create `components/sections/my-type/schema.ts` exporting a zod `dataSchema` (the section's own settings) and `meta` (name, description, defaults, icon) — copy `quote/schema.ts` as a template.
2. Create `components/sections/my-type/View.tsx` — the public rendering. Wrap it in `SectionShell` and use `SectionHeading` from `components/sections/shared.tsx` so background, spacing and headings behave like the others.
3. Create `components/sections/my-type/Fields.tsx` — the dashboard form for the section's own settings (use the field components from `components/ui/form.tsx`; text must be plain language).
4. Add the new value to the `SectionType` enum in `prisma/schema.prisma` and run `npm run db:migrate -- --name add_my_type`.
5. Register it in `lib/sections.ts` (`SECTION_DEFS`), `components/site/SectionRenderer.tsx` and `components/admin/pages/section-fields.ts`.
6. Run `npm run typecheck`. The "Add a section" dialog in the dashboard now offers it.

## Deploying to Vercel

1. **Database** — create a project at [neon.tech](https://neon.tech) and copy its *pooled* connection string.
2. **Media** — create a [Cloudinary](https://cloudinary.com) account; note the cloud name, API key and API secret.
3. **Push** the repository to GitHub and import it in Vercel.
4. **Environment variables** (Project → Settings → Environment Variables): `DATABASE_URL`, `AUTH_SECRET` (`openssl rand -base64 32`), `NEXT_PUBLIC_SITE_URL`, the three `CLOUDINARY_*` values, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`, and optionally `RESEND_API_KEY`, `INQUIRY_FROM_EMAIL`, `INQUIRY_NOTIFY_EMAIL`.
5. **Create the tables** from your computer, with the production `DATABASE_URL` in `.env`: `npm run db:deploy`.
6. **First content** — either `npm run db:seed` (sample content + owner account) or, for an empty site, `npm run admin:create -- --email you@example.com --name "Owner"`.
7. **Deploy.** Open `/admin/login`, sign in, change the password under *Account*, then replace the sample content.
8. Add the custom domain in Vercel and update `NEXT_PUBLIC_SITE_URL`.

> Vercel's file system is read-only, so Cloudinary is **required** in production — without it, uploads are refused with a clear message.

## Rotating `AUTH_SECRET`

Changing `AUTH_SECRET` signs everybody out (their cookies no longer verify) — nothing else is affected.

1. Generate a new value: `openssl rand -base64 32`.
2. Replace it in Vercel (Settings → Environment Variables) and redeploy.
3. Sign in again.

Do this whenever the secret may have leaked or a developer who knew it leaves.

## Security notes

* All dashboard routes are guarded twice: `proxy.ts` redirects unauthenticated requests, and every server action / route handler calls `requireAdmin()` itself (the proxy is never the only protection).
* Sign-in locks an email address / IP for 15 minutes after 5 wrong attempts (`LoginAttempt` table). Contact form: honeypot field plus 5 enquiries per hour per IP.
* Cookies are `httpOnly`, `sameSite=lax`, `secure` in production; state-changing route handlers also check the `Origin` header.
* CSP and other security headers are set in `next.config.ts` (`X-Frame-Options: SAMEORIGIN`, so the dashboard's own page preview works).
* Markdown the owner writes is rendered by `lib/markdown.tsx` — raw HTML is never rendered.
* Uploads are checked by type and size; local-mode images are re-encoded with `sharp`, which strips location data.
# chef-portfolio
