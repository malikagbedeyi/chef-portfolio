# Decisions

Choices the build brief did not make for us, and why. Newest decisions are not special — read top to bottom.

## Stack and tooling

* **Embedded Postgres for local work.** Docker and `psql` weren't available on the build machine (and Postgres.app was already using port 5432), so `embedded-postgres` is a dev dependency and `npm run db:local` starts a throw-away server on **port 5433** with data in `.local-db/` (git-ignored). `docker-compose.yml` is still provided and is the normal route.
* **`sharp` and `image-size` are runtime dependencies**, not dev ones: local uploads are re-encoded (strips location data from photos) and their dimensions recorded.
* **`bcryptjs`** (pure JS) instead of native `bcrypt` — no build step on Vercel; cost 12 as asked.
* **Cache Components.** The project runs Next 16 with `cacheComponents`. Public data getters use `"use cache"` + `cacheTag`; dashboard saves call `revalidateTag(tag, { expire: 0 })` so changes show instantly. Route-segment `runtime` exports were therefore removed.
* **Two root layouts, no top-level `app/layout.tsx`.** `app/(site)` renders the public site with the theme from the database; `app/admin` has its own `<html>` with a fixed palette, so a chef who picks an unreadable colour scheme can never lock himself out of the dashboard. Unknown URLs are caught by explicit `[...slug]` routes.
* **Fonts:** ten curated Google fonts via `next/font` (5 headings, 5 body) with `preload: false`, so a visitor downloads only the two fonts actually used. Font options must be literals in `next/font`, hence the repetition in `lib/fonts.ts`.
* **Images:** local files use Next's image optimiser; Cloudinary URLs bypass it and use a loader (`f_auto,q_auto`) so we don't double-process. Allowed qualities are 60/70/75/80.
* **Libraries added beyond the brief:** `embedded-postgres`, `image-size`, `sharp`, `bcryptjs`, `tsx`. Brand icons (Instagram, TikTok, YouTube…) are small inline SVGs in `components/site/SocialIcon.tsx` because the icon library has none.

## Structure

* **Section types live in folders** (`components/sections/<type>/schema.ts`, `View.tsx`, `Fields.tsx`) so adding a type touches one place — see README.
* **Dish and experience detail pages are dedicated routes** (`/menus/[slug]`, `/experiences/[slug]`), not side panels: they get their own address, share image and search listing. Unknown slugs return a real 404.
* **Generic collection actions** (reorder, show/hide, duplicate, delete) are shared by every list through an adapter table in `server/collections.ts`.
* **Inquiry budget options** are fixed in `lib/inquiry-options.ts`; the "What are you planning?" list comes from the Experiences the owner has switched on, plus "Something else".
* **Theme presets live in code** (`lib/theme-presets.ts`), not in the database. Applying one copies its colours and fonts into the single `Theme` row; the owner can then tweak any value (the preset name becomes "Custom"). Corners, button style and animations are separate from presets.
* **Contrast warnings** in Theme & Colours use WCAG AA (4.5:1 for text, 3:1 for the highlight colour) and warn rather than block.

## Behaviour

* **Animations:** a Theme switch, plus the visitor's own "reduce motion" setting, turns slide/zoom effects into plain fades (and stops auto-playing the hero Ken-Burns effect).
* **Hero video:** autoplays muted and looping with `playsInline`; the poster is shown first and on devices that refuse autoplay; a visible pause/sound control is provided.
* **Header over the hero:** transparent while the page opens with a full-bleed hero (CSS `body:has([data-hero-media])`), solid after scrolling or on pages without one.
* **Login lockout:** counted per email *and* per IP (5 failures / 15 minutes), stored in the database so it works across serverless instances.
* **Session:** a signed cookie valid for 7 days, renewed once a day while the owner is active (`proxy.ts`).
* **Contact form:** honeypot field named `website`; 5 enquiries per IP per hour; an event date from yesterday onward is accepted (a day and a half of leeway for time zones); earlier dates are refused with a plain message. Email alerts need Resend; without it the enquiry is still saved.
* **Deleting media that is in use is blocked**; the dialog lists where it is used ("Used in…") so the owner can replace it first.
* **Markdown** (long descriptions, rich text sections) supports headings, bold/italic, links, lists and quotes. Raw HTML is shown as plain text.
* **EXIF stripping** happens for local uploads (re-encoded with `sharp`). Cloudinary strips metadata from the delivered derivatives by default.
* **Dashboard words:** plain language only — no developer terms (for example the URL slug is called the "web address").

## Placeholder content

* `content/seed-content.json` has 27 media entries (photos + one video), all free-licence placeholder files downloaded by `npm run media:placeholders` and credited in `public/placeholder/CREDITS.md`. Several photos are not an exact match to the dish named (e.g. the scallops plate has a dark sauce); replace them with real photography.
* Phone number, email and social links are obviously fake (`.example` domain, `+234 801 234 5678`).

## Not done / limits

* No Docker run was possible on the build machine; the SQL migration and seed were verified on the embedded Postgres instead.
* Cloudinary and Resend were not exercised against real accounts (no keys available); the code paths are written and type-checked, and the local fallbacks were tested.

## Dashboard details (Site Settings and Navigation)

* **Social icons in the dashboard** use the closest general icon (the icon library has no brand logos); the public site shows real brand icons.
* **Leaving a form with unsaved changes** asks first when using the browser's close/reload and when clicking a link inside the dashboard. The browser's Back button is not intercepted.
* **After a failed save** the Site Settings form jumps to the first tab that has a problem, and tabs with problems get a red dot.
* **Web addresses:** social and map links accept `instagram.com/x` and add `https://`. Other links (announcement, menu) must start with `/`, `https://`, `mailto:` or `tel:`.
* **Social links:** a maximum of 6, one per platform.
* **Menu links:** only one can be the highlighted button — switching one on switches the old one off. A link whose page is switched off is shown with a "Hidden" note and left out of the live menu.

## Dashboard details (Overview, Inquiries, Account, Admin users, command-line tools)

* **Account screen:** wrong "current password" attempts count toward the same 5-try lock as signing in, so a stolen session can't be used to guess the password.
* **Overview:** "Recent changes" hides sign-ins and shows the latest 8 other changes. The "missing description" reminder counts all photos, not only those in use. The greeting ("Good morning") is worked out in the browser so it matches the owner's own clock.
* **Inquiries:** search, filters and "Show more" live in the address (`?status=&q=&limit=`). Opening an inquiry marks it Read (no toast, no history entry). The CSV starts with a byte-order mark (Excel-friendly), honours the current filter, and prefixes cells that start like a spreadsheet formula (`=`, `@`, `+`, `-`) with `'` so they can't run when opened.
* **Admin users:** an owner can't change their own role or remove themselves, and the last owner can't be removed or demoted. Editors who open the Admin users page see "We couldn't find that page".
* **Command-line tools:** `admin:create` and `admin:reset-password` take flags or ask questions; passwords typed at a terminal are not echoed. `admin:reset-password` also clears the account's failed-sign-in lock.

## Dashboard details (Pages, Dishes, Experiences, lists, Gallery, Media Library)

* **Page sections:** new sections are created visible at the end of the page, with empty text, then their panel opens. Duplicates sit right after the original, start hidden, and get "(copy)" and a cleared jump link. HOME can't be unpublished. Each section type only saves the settings it actually uses, and a background that isn't allowed for the type is refused.
* **Page editing aids:** a live preview of the page sits beside the list on wide screens (a button opens it on smaller ones), with phone/computer sizes and a refresh button.
* **New dishes and experiences start hidden.** The small "Add" dialog collects only the basics; the owner switches them on after adding details. Their web address follows the name until it is edited by hand; a duplicate address gives a friendly message.
* **Reordering dishes** is only on while one menu section is selected (so the order is unambiguous). Deleting a menu section keeps its dishes (they show as "No section").
* **Press:** a link typed without `https://` gets it added; the date is stored at midday UTC so the calendar day never shifts with the time zone.
* **Gallery:** renaming a category keeps its web address. Removing an item from the gallery never deletes the file from the Media Library. "Add from library" adds one file per pick. Star, show/hide and delete update instantly and roll back on error.
* **Media Library:** "Replace file" only accepts the same kind (photo for photo, video for video). A video's focal point is chosen on its still picture. Photos still in use can't be deleted and the panel says where they are used. Local-disk uploads only work in development; in production the dashboard explains that photo storage must be connected (Cloudinary).
* **Shared UI fixes made during the build:** closing a side panel with unsaved changes now always asks first (including the footer "Cancel" button); drag-and-drop lists use a stable id so they don't cause a hydration warning.
