# BUILD PROMPT — Chef Portfolio + Content Dashboard

> Paste this whole file to the code agent (or tell it: "Read BUILD_PROMPT.md in the project root and build everything in it").

---

## 0. Your mission and how to work

Build a **professional chef portfolio website** plus a **private admin dashboard** at `/admin` that controls **everything** the public site shows: every piece of text, every image and video, colours, fonts, page sections (order, show/hide), menus, services, gallery, reviews, press, FAQs, contact details, SEO and the navigation. The site will be handed over to a chef who is **not technical**. After handover he must never need a developer to change his website's content or look.

For now the site uses a **made-up chef, "Elias Moreau"**, with free stock photos and videos. All of this placeholder content is in `content/seed-content.json`.

**Rules for this job:**

1. **Finish everything in this file in one pass.** Do not stop to give partial reports, do not ask "should I continue?", and do not leave TODOs, stubs, "coming soon" screens or fake buttons. If something is unclear, make the sensible choice, note it in `DECISIONS.md`, and keep going.
2. **This is Next.js 16.** APIs differ from your training data. Before writing code, read the relevant guides in `node_modules/next/dist/docs/` (App Router, caching / `use cache` / cache tags, `proxy.ts` (it replaced `middleware.ts`), Server Actions, `next/image`, `next/font`, metadata). Follow `AGENTS.md`.
3. **Prisma 7** is already set up: the generator is `prisma-client` with output `lib/generated/prisma`, the DB URL lives in `prisma.config.ts`, and `lib/prisma.ts` creates the client with the `@prisma/adapter-pg` driver adapter. Import the client from `@/lib/prisma` and types from `@/lib/generated/prisma/client`. Do not switch back to the old setup.
4. Do not change the tech stack in §2. You may add small libraries if they clearly help; list them in `DECISIONS.md`.
5. Done means **"I checked it in the browser and it works"** — see §13. Run the build, lint and type check, and fix every error before you finish.

---

## 1. Already set up (do not redo)

| Path | What it is |
|---|---|
| `package.json` | Next 16.5, React 19.3, Tailwind 4, Prisma 7.10, `@prisma/adapter-pg`, `pg`, `zod`, `bcryptjs`, `jose`, `cloudinary`, `motion`, `sonner`, `react-hook-form`, `@hookform/resolvers`, `@dnd-kit/*`, `lucide-react`, `react-colorful`, `yet-another-react-lightbox`, `server-only`, `tsx`, `dotenv` + npm scripts |
| `prisma/schema.prisma` | **Full content model**: build on it. You may add fields or models if you really need to. Do not remove or rename any. |
| `prisma.config.ts` | Prisma 7 config (schema path, migrations, seed command `tsx prisma/seed.ts`) |
| `lib/prisma.ts` | Shared Prisma client |
| `content/seed-content.json` | All placeholder content + the media list (what each stock photo/video should show and the exact file name to save it as) |
| `.env.example` / `.env` | Environment variables (`.env` already has a generated `AUTH_SECRET` and a local DB URL) |
| `docker-compose.yml` | Optional local Postgres 17 (`docker compose up -d`) |
| `AGENTS.md`, `CLAUDE.md` | Agent rules (Next.js block + project rules) |

npm scripts already defined: `dev`, `build`, `start`, `lint`, `typecheck`, `postinstall` (prisma generate), `db:migrate`, `db:deploy`, `db:seed`, `db:reset`, `db:studio`, `admin:create`, `admin:reset-password`, `media:placeholders`. **You write the files these scripts call** (`prisma/seed.ts`, `scripts/create-admin.ts`, `scripts/reset-password.ts`, `scripts/fetch-placeholders.ts`).

---

## 2. Stack (fixed)

- **Next.js 16 App Router**, TypeScript strict, Server Components by default, Server Actions for every dashboard write.
- **Tailwind CSS 4** (CSS-first config in `app/globals.css` using `@theme`), with colours and fonts coming from CSS variables set by the Theme (see §8).
- **PostgreSQL + Prisma 7** (local Docker or Neon in production).
- **Cloudinary** for uploaded images and videos in production. **Local `/public/uploads` fallback** when the Cloudinary env vars are empty (dev only).
- **Auth:** your own email + password login. Use `bcryptjs` hashes, a `jose`-signed JWT in an httpOnly, secure, sameSite=lax cookie, `proxy.ts` to guard `/admin/**`, **and** a `requireAdmin()` check inside every server action and admin route handler. The proxy alone is not enough.
- **UI:** `motion` (Framer Motion) for animation, `lucide-react` icons, `sonner` toasts, `@dnd-kit` drag-to-reorder, `react-colorful` colour picker, `yet-another-react-lightbox` for the gallery, `react-hook-form` + `zod` for forms (share the zod schemas between client and server).
- Hosting target: **Vercel + Neon + Cloudinary**. Nothing may rely on writing to the server's disk in production.

---

## 3. First-run setup (run these yourself)

1. `npm install`
2. Database: if Docker is available, `docker compose up -d`. If not, use whatever Postgres is reachable and update `DATABASE_URL` in `.env`. If no database can be started, say so clearly at the end and carry on building everything else.
3. `npm run db:migrate -- --name init`
4. **Placeholder media:** write `scripts/fetch-placeholders.ts` (`npm run media:placeholders`). It downloads free-licence stock media (Unsplash / Pexels licence: free for commercial use) that match each `find` description in `content/seed-content.json → media[]`. It saves each file under the exact `file` path inside `/public`, makes the video posters (first frame, or a matching stock still), creates the 1200×630 `og-share.jpg`, and writes `public/placeholder/CREDITS.md` (file → source URL → author → licence). Keep videos **≤ 12 MB, 1080p, H.264 MP4, no audio needed**. Choose good-looking, real photos of chefs, kitchens and plated food. Do not use photos of famous or real named chefs. If a download source fails, try another free source. **No missing or broken media is allowed.**
5. `npm run db:seed`: write `prisma/seed.ts` (see §4.2).
6. `npm run dev` and check everything in the browser (§13).

---

## 4. Data & content

### 4.1 Model overview (see `prisma/schema.prisma`)

- **SiteSettings** (one row, id `"default"`): name, title, tagline, bio, logo, favicon, portrait, contact details, socials, SEO defaults, announcement bar, footer.
- **Theme** (one row): 8 colours, heading font, body font, corner style, button style, animations on/off, preset name.
- **NavItem**: header menu (label, link, order, show/hide, "button" style, open in new tab).
- **Page** (7 fixed pages: HOME, ABOUT, MENUS, EXPERIENCES, GALLERY, PRESS, CONTACT) → **Section[]** (ordered, show/hide, typed content).
- Collections: **Dish / DishCategory**, **Service**, **GalleryItem / GalleryCategory**, **Testimonial**, **PressItem**, **TimelineEntry**, **Stat**, **Faq**.
- **Media** library: every image/video, with alt text, credit, focal point and tags. All content links to Media by id.
- **Inquiry**: booking/contact form submissions with status + private notes.
- **AdminUser**, **AuditLog** (plain-language "recent changes"), **LoginAttempt** (rate limiting).

### 4.2 Seed (`prisma/seed.ts`)

- Reads `content/seed-content.json`. **Idempotent**: running it twice must not create duplicates. Use upserts keyed by slug / `id: "default"`; for pages, replace the sections of a page only when the page has no sections yet, or when `--force` is passed. `db:reset` runs `prisma migrate reset --force`, which re-seeds.
- Creates Media rows (`provider: LOCAL`, url = file path) for every `media[]` entry and resolves the `"media": "<key>"` references to ids. For images, read the real width/height from the file (use `image-size` or `sharp` metadata).
- Creates the first OWNER admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` if no admin exists yet. Print the login URL and email at the end of the seed.
- Saves `themePresets` into code as `lib/theme-presets.ts` (not the DB). The dashboard offers them as one-click presets.

### 4.3 `Section.data` shapes (validate each with zod in `lib/sections.ts`)

Shared fields on every section: `eyebrow`, `heading`, `subheading`, `body`, `media`, `media2`, `ctaLabel/ctaHref`, `cta2Label/cta2Href`, `background`, `layout`, `isVisible`, `adminLabel`, `anchorId`.

| Type | `data` keys (all optional, with defaults) | Notes |
|---|---|---|
| HERO | `overlayOpacity` 0–0.8 (0.45), `textAlign` left/center, `height` full/medium/small (full on Home), `showScrollHint` | Video bg autoplays muted, loops, uses `playsInline` and shows the poster first. Falls back to the image. |
| INTRO / SPLIT_FEATURE | `layout` image-left / image-right | |
| SIGNATURE_DISHES | `mode` featured / all-by-category, `limit`, `showFilters` | featured = `isFeatured` dishes |
| SERVICES | `mode` featured / all-detailed | |
| STATS | `animateNumbers` (true) | numbers count up when they scroll into view |
| GALLERY_PREVIEW | `mode` featured / all, `limit`, `showFilters` | |
| TESTIMONIALS | `style` carousel / grid | |
| PRESS_STRIP | `mode` logos / all-detailed | |
| TIMELINE, FAQ | none | |
| QUOTE | none | `heading` = quote, `subheading` = attribution |
| VIDEO_FEATURE | `autoplay` (true), `showControls` | |
| CTA_BANNER | none | |
| CONTACT_DETAILS | `successMessage`, `showWhatsApp`, `showMap` | |
| RICH_TEXT | none | `body` supports simple markdown (headings, bold, links, lists). Render it safely, with no raw HTML. |

The dashboard can **add** a section of any type to any page, **duplicate**, **delete** (with confirm), **reorder** and **show/hide** it.

---

## 5. Public website

### 5.1 Pages & routes

`/` Home · `/about` · `/menus` · `/menus/[slug]` dish detail (or a side panel opened from the grid with a shareable URL; your choice, note it) · `/experiences` · `/experiences/[slug]` · `/gallery` · `/press` · `/contact` · custom `not-found` · `sitemap.xml` · `robots.txt`.

Each page renders its visible Sections in order through one `SectionRenderer` (a map from type to component). A page with `isPublished = false` returns 404 and drops out of the nav. Header and footer are global and fully data-driven (logo or logo text, NavItems, button item, socials, contact, footer text, copyright name with the current year). The announcement bar can be closed and remembers that per visitor (localStorage, wrapped in try/catch).

### 5.2 Design direction

- Feel: **modern, warm, premium hospitality.** Editorial confidence, full of life. It must not look like a template and must not read like a plain document. Big food photography, generous white space, strong serif headings with a clean sans body, and the accent colour used **sparingly** (small labels, lines, hover states, one key button).
- Default theme: light **Ivory & Olive** (values in seed). Every colour and font comes from the theme variables, so a preset change restyles the whole site. Nothing is hard-coded.
- Make each section type look different, so pages don't feel like repeated cards: e.g. signature dishes as a horizontal drag/scroll rail with large images and hover reveal; services as alternating image/text rows with an "includes" list; stats as large numerals on the primary colour; testimonials as a calm auto-advancing carousel with a big quote mark; press as an infinite logo/outlet marquee; timeline as a vertical line with year markers that fill in as you scroll; gallery as a masonry grid with filters and lightbox (videos play in the lightbox).
- **Motion with purpose:** a staggered fade/slide in for headings and cards as they scroll into view; slow Ken-Burns or gentle parallax on hero images; image zoom on hover; a smooth header that turns solid with a shadow after you scroll; animated mobile menu; button hover micro-interactions; page transitions kept subtle. Respect `prefers-reduced-motion` **and** the Theme `animations` switch (off = no movement, just fades).
- Mobile first. Check at 360, 390, 768, 1024, 1280 and 1920 px wide. On phones, use more imagery, sticky "Book the Chef" button at the bottom and a WhatsApp button (if a number is set).
- Use custom-styled dropdowns everywhere (including the contact form). Never the browser's native `<select>` look.

### 5.3 Contact / booking form

Fields: name*, email*, phone, experience type (options = visible Services + "Other"), event date (custom date picker; dates in the past are not allowed), guests, location, budget (custom dropdown of ranges), message*. Validate with zod on client and server. Add a honeypot field, rate-limit to 5 per IP per hour, and show a friendly success state using `successMessage`. Save to `Inquiry`. If `RESEND_API_KEY` is set, email the chef (`INQUIRY_NOTIFY_EMAIL` or the email saved in SiteSettings) with the inquiry details, using a plain `fetch` to the Resend API. If email fails, the inquiry is still saved and the visitor still sees success.

### 5.4 SEO, performance, accessibility

- `generateMetadata` on every page from Page/SiteSettings (title, description, Open Graph image, canonical using `NEXT_PUBLIC_SITE_URL`). Dynamic favicon from SiteSettings (fall back to the default). JSON-LD `Person` + `FoodEstablishment`-style `LocalBusiness` on Home.
- `next/image` for every image, with `object-position` from the media focal point. Add `res.cloudinary.com` to `images.remotePatterns`. Videos use `preload="metadata"` and the poster, and pause when off-screen.
- Aim for a Lighthouse score of ≥ 90 for performance and accessibility on mobile. Use proper heading order, alt text from Media, visible focus rings, enough colour contrast, keyboard-usable menus, lightbox and carousels.
- Public pages are cached and **invalidated on every dashboard save** (cache tags per model, e.g. `site`, `theme`, `nav`, `page:HOME`, `dishes`...). A change in the dashboard must show on the live site straight after saving, with no redeploy.

---

## 6. Admin dashboard (`/admin`)

### 6.1 Access

- `/admin/login`: email + password, "show password" toggle, clear error messages. After 5 failed tries in 15 minutes (per email and per IP, using `LoginAttempt`) the login is locked for 15 minutes.
- Session cookie lasts 7 days (sliding). Log out button. `/admin/account`: change name, email and password (asks for the current password). OWNER can add/remove admin users and choose OWNER or EDITOR.
- `scripts/create-admin.ts` and `scripts/reset-password.ts` (interactive prompts or `--email --password` flags) for emergencies.

### 6.2 Layout & feel

- Light, clean, friendly. It is built for a **non-technical owner**. Left sidebar (collapses to a drawer on mobile), top bar with "View website ↗" and the user menu. Fully usable on a phone, because the chef will often edit from his phone.
- Plain-language labels and a one-line helper text under fields ("This is the big line people see first on your homepage"). No developer words (no "slug", "JSON", "enum", "CTA"): say "Web address", "Button text", "Button link", etc. For link fields, offer a picker of the site's pages plus "custom link".
- Patterns: **lists** with thumbnails, drag handles, show/hide switches and a "…" menu (Edit / Duplicate / Delete). **Edit** opens a **full-height side panel** from the right, over a dark overlay. **Create new** opens a **centred dialog**, then continues in the side panel. Saving shows a toast. If you try to leave with unsaved changes, it warns you. Delete always asks first, in plain words.
- Custom dropdowns, custom date picker, switches, colour fields with a swatch + hex + picker, character counters on SEO fields (title 60, description 160) with a green/amber hint.
- Empty states with one clear action. Loading skeletons. Friendly error states.

### 6.3 Screens (sidebar order)

1. **Overview**: welcome line, counters (new inquiries, dishes, gallery items, reviews), latest 5 inquiries, "recent changes" from AuditLog, quick links ("Change homepage video", "Add a dish", "Change colours"), and a reminder if alt text is missing on any image.
2. **Inquiries**: table/list with status filters and search; open one in the side panel; change status (New / Read / Replied / Booked / Archived), private notes, one-click "Reply by email" (mailto) and "WhatsApp" links, delete. Opening one marks it Read. Export CSV.
3. **Pages**: list of the 7 pages. Inside a page: page title, SEO title/description/share image, published switch, then the **section list** (drag to reorder, show/hide, add section → type picker with small preview pictures and a plain description, duplicate, delete). Editing a section opens a form that shows **only the fields that section type uses**, with type-specific `data` controls (sliders for overlay, segmented controls for layout and height, etc.). Add a **Preview** pane (iframe of the real page) that reloads after each save, shown beside the list on wide screens and behind a "Preview" toggle on small ones.
4. **Menus & Dishes**: categories (add, rename, reorder, show/hide) and dishes (image, name, description, story, category, dietary tags as chips, signature/featured switches, reorder within category, show/hide, web address auto-generated from the name and editable).
5. **Experiences**: services with every field from the model; "What's included" is an editable, reorderable list.
6. **Gallery**: grid view with drag-reorder; bulk upload (many files at once, with a progress bar per file); categories; featured switch; bulk select → change category / hide / delete.
7. **Reviews** (Testimonials), 8. **Press & Awards**, 9. **Journey** (Timeline), 10. **Numbers** (Stats), 11. **FAQs**: list + side-panel editing as above.
12. **Media Library**: grid of all images/videos with search, type filter and tags. Upload (drag & drop, multiple, images ≤ 15 MB, videos ≤ 200 MB). Side panel: preview, alt text, caption, credit, tags, **focal point picker** (click on the image to set it, shows a live crop preview at 3 shapes), **Replace file** (keeps the same id, so every place using it updates), copy URL, delete. Deleting is blocked while the media is in use: show "Used in: Home › Opening video, Dish › Lamb shoulder…" with links.
13. **Navigation**: header links (label, page/custom link, button style, new tab, reorder, show/hide).
14. **Site Settings**: tabs for **Identity** (names, title, tagline, bio, logo, logo text, favicon, portrait), **Contact** (email, phone, WhatsApp, location, address, map link, response time text), **Social** (add/remove/reorder: platform dropdown + URL), **SEO & sharing** (defaults + share image with a live "how it looks when shared" card), **Announcement bar**, **Footer**.
15. **Theme & Colours**: preset cards (one click applies them and still lets you fine-tune), 8 colour fields, heading font and body font pickers (each option shown in its own font), corner style, button style, animations switch. **Live preview panel** that renders real site components (header, hero text, buttons, a dish card, a testimonial) with the unsaved values. Warn when text/background contrast is below WCAG AA. "Reset to preset" button.
16. **Account** (and **Admin users** for OWNER).

### 6.4 Every write

Server action → `requireAdmin()` → zod validate → Prisma write (use a transaction for reorders) → AuditLog row with a plain sentence → invalidate the right cache tags/paths → return `{ ok, message, fieldErrors? }` → the client shows a toast. Use optimistic UI for switches and reordering, and roll back on error.

---

## 7. Media pipeline

- `lib/storage.ts` with one interface: `getUploadTarget()`, `finalizeUpload()`, `deleteMedia()`, `replaceMedia()`.
- **Cloudinary mode** (env vars set): the browser uploads **straight to Cloudinary** with a **signed** upload (a server action makes the signature; folder `CLOUDINARY_FOLDER`). This avoids server body-size limits and lets big videos through. Then a server action saves the Media row (url, publicId, width, height, duration, bytes, format). The video poster comes from Cloudinary's first-frame transformation. Serve images through Cloudinary auto format/quality (`f_auto,q_auto`) with a custom `next/image` loader.
- **Local mode** (no Cloudinary env vars): a route handler streams files to `public/uploads/YYYY/MM/` (dev only). Show a yellow notice in the Media Library: "Uploads are being saved on this computer. Connect Cloudinary before going live."
- Accepted types: jpg, png, webp, avif, gif (images); mp4, webm, mov (videos). Check MIME type and size on the server too. Strip EXIF location data from images where possible.

---

## 8. Theme engine

- `lib/fonts.ts`: load a curated set with `next/font/google`, each with a CSS `variable`: headings `fraunces`, `cormorant` (Cormorant Garamond), `playfair` (Playfair Display), `bodoni` (Bodoni Moda), `dmserif` (DM Serif Display); body `manrope`, `inter`, `dmsans` (DM Sans), `jost`, `outfit`. Put all the variable classes on `<html>`. The browser only downloads the fonts that are actually used.
- Root layout reads the Theme (cached, tag `theme`) and prints a `<style>` on `:root` with `--color-background`, `--color-surface`, `--color-text`, `--color-muted`, `--color-primary`, `--color-on-primary`, `--color-accent`, `--color-border`, `--font-heading`, `--font-body`, `--radius`. Map them in `globals.css` with Tailwind 4 `@theme inline` so classes like `bg-background text-primary font-heading rounded-theme` work.
- Buttons, cards and inputs read `--radius` and the button style. Derive hover/soft shades with `color-mix()`.

---

## 9. Security checklist

Auth check in **every** admin server action and route handler · zod on every input · CSRF safety from Server Actions plus a same-origin check on route handlers · bcrypt cost 12 · login rate limiting · security headers in `next.config.ts` (CSP that allows Cloudinary, Google Fonts via next/font self-hosting, Resend not needed client-side; `X-Frame-Options` SAMEORIGIN so the admin preview iframe works; Referrer-Policy; Permissions-Policy) · no secrets in client bundles · `AUTH_SECRET` required at startup in production · admin pages `noindex` · markdown rendered without raw HTML · uploads checked by MIME type and size.

---

## 10. Files you must also write

- `README.md`: replace it with a developer guide: what it is, stack, setup (Docker or Neon), env vars table, scripts, project structure, how to add a new section type, deploy to Vercel step by step (Neon DB, Cloudinary, env vars, `npm run db:deploy`, seed or create admin), and how to rotate `AUTH_SECRET`.
- `docs/HANDOVER.md`: a **plain-English guide for the chef** with short numbered steps: logging in, changing the homepage video, adding a dish, uploading gallery photos, changing colours/fonts, answering inquiries, changing your password, plus a "what to send your developer" section (domain, Cloudinary, Neon, Resend ownership transfer).
- `DECISIONS.md`: every choice you made that this prompt didn't decide.
- `public/placeholder/CREDITS.md`: media credits.

---

## 11. Quality bar

- TypeScript strict, no `any` unless justified in a comment. No console errors or hydration warnings. No unused code.
- Clear structure: `app/(site)/…` public routes, `app/admin/(auth)/login`, `app/admin/(panel)/…` dashboard, `components/site/*`, `components/admin/*`, `components/ui/*` (shared primitives: Button, Input, Textarea, Select (custom), Switch, Dialog, SidePanel, Tabs, ColorField, MediaField, DatePicker, SortableList, ConfirmDialog, EmptyState, Skeleton), `lib/*` (prisma, auth, storage, sections, fonts, theme, validators, cache-tags, audit), `server/actions/*`.
- Each public section is its own component, and the dashboard form for it lives next to its zod schema, so adding a new section type is one folder.

---

## 12. Out of scope (do not build)

Online payments, a blog, multiple languages, customer accounts.

---

## 13. Definition of done (check every line before you finish)

Run: `npm run typecheck`, `npm run lint`, `npm run build`. All must pass with zero errors. Then, with `npm run dev` running, open the site in the browser and check:

- [ ] All 7 public pages render with the seeded content, real photos and videos, no broken images, at 360 / 768 / 1280 / 1920 px wide.
- [ ] The Home hero video autoplays muted on desktop and mobile, with the poster showing first.
- [ ] Animations run smoothly, and they turn off when the Theme `animations` switch is off or reduced-motion is on.
- [ ] Contact form: validation errors show, a valid submit saves an Inquiry and shows success, the honeypot blocks bots, and the rate limit works.
- [ ] Log in at `/admin` with the seed admin. A wrong password shows an error, and 5 wrong tries lock the login.
- [ ] **Edit → live check, for each of these:** change the Home hero heading; swap the hero video for an image; reorder Home sections; hide a section; add a RICH_TEXT section; add a dish with a new uploaded photo; reorder gallery items; change a nav label; change the phone number; apply the "Terracotta Kitchen" preset; change the heading font; turn on the announcement bar. Each change must appear on the public site straight after saving.
- [ ] Media: upload an image and a video (local mode), set a focal point, replace a file, and confirm that deleting a used item is blocked with the "Used in" list.
- [ ] Inquiries: status change, notes and CSV export work.
- [ ] Change the password, log out, and log in with the new one.
- [ ] The dashboard is fully usable at 390 px wide.
- [ ] `npm run db:seed` run twice creates no duplicates.
- [ ] The README, HANDOVER, DECISIONS and CREDITS files are written.

## 14. Final message to me

Keep it short: what was built, how to run it (3–4 commands), the admin login URL and seed email, anything you could not do and why (e.g. no Docker), and where `DECISIONS.md` is. No long recap.
