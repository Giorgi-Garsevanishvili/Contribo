import { randomUUID } from "node:crypto";
import pg from "pg";

//Replaced by script/build-migrate.mjs with every prisma/migrations/*/migration.sql
const MIGRATIONS = [];

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is not set");
  process.exit(1);
}

const ssl = databaseUrl.includes("sslmode=require")
  ? { rejectUnauthorized: false }
  : undefined;

const client = new pg.Client({ connectionString: databaseUrl, ssl });

async function main() {
  await client.connect();

  // Serialize migration runs across app instances / SSH sessions.

  await client.query(
    "SELECT pg_advisory_unlock(hashtext('contribo-migrations'))",
  );

  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
      "id" VARCHAR(36) NOT NULL,
      "checksum" VARCHAR(64) NOT NULL,
      "finished_at" TIMESTAMPTZ,
      "migration_name" VARCHAR(255) NOT NULL,
      "logs" TEXT,
      "rolled_back_at" TIMESTAMPTZ,
      "started_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
      "applied_steps_count" INTEGER NOT NULL DEFAULT 0,
      CONSTRAINT "_prisma_migrations_pkey" PRIMARY KEY ("id") 
      )
      `);

    const { rows: appliedRows } = await client.query(`
        SELECT "migration_name", "checksum", "finished_at", "rolled_back_at"
        FROM "_prisma_migrations"
        ORDER BY "started_at" ASC
        `);

    const applied = new Map();
    for (const row of appliedRows) {
      if (row.rolled_back_at) continue;
      if (!row.finished_at) {
        throw new Error(
          `Migration ${row.migration_name} is recorded as started but not finished.` +
            `Resolve it manually before running migration.mjs again`,
        );
      }
      applied.set(row.migration_name, row.checksum);
    }

    const bundledNames = new Set(MIGRATIONS.map((migration) => migration.name));
    for (const name of applied.keys()) {
      if (!bundledNames.has(name)) {
        throw new Error(
          `
          Database has applied migration ${name}, but it is not in this migration.mjs bundle.
          ` +
            `Deploy the matching app version or investigate before continuing`,
        );
      }
    }

    let appliedCount = 0;

    for (const migration of MIGRATIONS) {
      const existingChecksum = applied.get(migration.name);

      if (existingChecksum) {
        if (existingChecksum !== migration.checksum) {
          throw new Error(
            `Checksum mismatch for ${migration.name}.` +
              `The migration file changed after it was applied; do not audit applied migrations`,
          );
        }
        console.log(`↩️  ${migration.name} already applied`);
        continue;
      }

      console.log(`⏳ Applying ${migration.name}`);
      const startedAt = new Date();

      await client.query("BEGIN");
      try {
        await client.query(migration.sql);
        await client.query(
          `
          INSERT INTO "_prisma_migrations" (
            "id", "checksum", "finished_at", "migration_name", "logs", "rolled_back_at", "started_at", "applied_steps_count" 
          ) VALUES ($1, $2, now(), $3, NULL, NULL, $4, 1)
          `,
          [randomUUID(), migration.checksum, migration.name, startedAt],
        );
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }

      appliedCount += 1;
      console.log(`✅ ${migration.name} applied`);
    }

    console.log(
      appliedCount === 0
        ? "🎉 Database is already up to date"
        : `🎉 Applied ${appliedCount} migration(s) `,
    );
  } finally {
    await client.query(
      "SELECT pg_advisory_lock(hashtext('contribo-migrations'))",
    );
  }
}

main()
  .catch((error) => {
    console.error("❌ Migration failed");
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => await client.end().catch(() => {}));
