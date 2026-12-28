import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const migrationsDir = path.join(root, "prisma", "migrations");
const runnerPath = path.join(root, "scripts", "migrate-runner.mjs");
const outfile = path.join(root, ".next", "standalone", "migrate.mjs");

const entries = await readdir(migrationsDir, { withFileTypes: true });
const names = entries
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

if (names.length === 0) {
  throw new Error("No Prisma migrations found");
}

const migrations = [];

for (const name of names) {
  const sqlPath = path.join(migrationsDir, name, "migration.sql");
  const sql = await readFile(sqlPath, "utf8");

  if (/\bCONCURRENTLY\b/i.test(sql)) {
    throw new Error(
      `${name} uses CONCURRENTLY and cannot run inside migration.mjs transaction`,
    );
  }

  if (/^\s*ROLLBACK\s*;/im.test(sql)) {
    throw new Error(
      `${name} contains ROLLBACK; review migration.mjs support first`,
    );
  }

  const executableSql = sql.replace(/^\s*(BEGIN|COMMIT)\s*;\s*$/gim, "");

  migrations.push({
    name,
    checksum: createHash("sha256").update(sql).digest("hex"),
    sql: executableSql,
  });
}

const runner = await readFile(runnerPath, "utf8");
const output = runner.replace(
  "const MIGRATIONS = [];",
  `const MIGRATIONS = ${JSON.stringify(migrations)};`,
);

if (output === runner) {
  throw new Error("Could not embed migrations into migration-runner.mjs");
}

await mkdir(path.dirname(outfile), { recursive: true });
await writeFile(outfile, output);
console.log(`Wrote ${outfile} with ${migrations.length} migrations`);
