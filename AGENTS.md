<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Project rules — Chef Portfolio

- The full build brief is `BUILD_PROMPT.md`. Finish everything it asks in one pass. No partial reports, no TODOs, no stubs.
- Prisma 7: client generated to `lib/generated/prisma`; import the client from `@/lib/prisma`. DB URL lives in `prisma.config.ts`.
- Never hard-code content, colours or fonts on the public site. Everything comes from the database (SiteSettings, Theme, Page/Section, collections) so the owner can edit it in `/admin`.
- Every admin write: `requireAdmin()` → zod → Prisma → AuditLog → invalidate cache tags → toast.
- Dashboard copy is plain language for a non-technical chef. No developer words.
- Custom-styled dropdowns only. Never the native `<select>` look.
- Light default theme. Use the accent colour sparingly.
- Before saying you're done: `npm run typecheck && npm run lint && npm run build`, then check the pages in a browser.
