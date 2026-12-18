// Runs a Prisma command against the LIVE (Neon) database.
//   npm run neon:migrate   →  prisma migrate deploy
//   npm run neon:seed      →  prisma db seed
//
// Settings come from .env.neon and OVERRIDE anything already set in the terminal
// (some editor terminals pre-load .env, which would otherwise point at the local database).
import { config } from "dotenv";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

if (!existsSync(".env.neon")) {
  console.error("✖ .env.neon not found. Run this from the chef-portfolio folder.");
  process.exit(1);
}

config({ path: ".env.neon", override: true, quiet: true });

const url = process.env.DATABASE_URL ?? "";
if (!/\.neon\.tech\//.test(url)) {
  console.error("✖ DATABASE_URL in .env.neon is not a Neon address, so nothing was run.");
  process.exit(1);
}

const safe = url.replace(/:\/\/[^@]*@/, "://***@").split("?")[0];
console.log(`→ Using the LIVE database: ${safe}\n`);

const res = spawnSync(process.execPath, ["node_modules/prisma/build/index.js", ...process.argv.slice(2)], {
  stdio: "inherit",
  env: process.env,
});
process.exit(res.status ?? 1);
