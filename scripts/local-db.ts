/**
 * Local Postgres without Docker.  Run:  npm run db:local
 * Starts a real PostgreSQL server on localhost:5433 (data kept in ./.local-db). Point DATABASE_URL in .env at this port (.env.example uses 5432, the Docker default).
 * Leave it running in its own terminal tab while you work. Press Ctrl+C to stop it.
 */
import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "node:fs";
import path from "node:path";

const dataDir = path.join(process.cwd(), ".local-db");
const firstRun = !existsSync(path.join(dataDir, "PG_VERSION"));

const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user: "chef",
  password: "chef",
  port: Number(process.env.LOCAL_DB_PORT ?? 5433),
  persistent: true,
});

async function main() {
  if (firstRun) {
    await pg.initialise();
  }
  await pg.start();
  if (firstRun) {
    await pg.createDatabase("chef_portfolio");
  }
  console.log("Local database is running on postgresql://chef:chef@localhost:5433/chef_portfolio  (Ctrl+C to stop)");
}

async function stop() {
  await pg.stop();
  process.exit(0);
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
