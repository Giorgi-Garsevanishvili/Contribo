# Seed Contribo from Azure App Service SSH (VNet Setup)

Use this after a successful standalone deployment when PostgreSQL is private
on an Azure VNet.

The deployed package contains `seed.mjs` beside `server.js`. Run it from App
Service SSH because App Service is VNet-integrated and can reach the private
database. GitHub-hosted runners cannot reach that database.

## Before you start

Confirm:

- GitHub Actions deployment finished successfully.
- The deployed package was built with `npm run build:seed`, so `seed.mjs` is in
  the standalone package.
- Database migrations have already been applied. `seed.mjs` seeds data only;
  it does not create tables.
- Azure App Service environment variables contain `DATABASE_URL`.
- `INITIAL_USER_EMAIL` is set in App Service environment variables, or you will
  supply it inline for the seed command.

Do not print or paste `DATABASE_URL`. It contains database credentials.

## 1. Open Azure SSH

In Azure Portal:

```text
App Service "Contribo" -> Development Tools -> SSH -> Go (OR Follow newest UI)
```

## 2. Go to the deployed app directory

```bash
cd /home/site/wwwroot
```

## 3. Verify the seed file exists

```bash
ls -l server.js seed.mjs
```

Expected: both files exist.

If `seed.mjs` is missing, stop. The deployed package predates the seed-bundle
setup or the build did not include it. Fix the build/package validation and
redeploy. Do not run `npx prisma db seed` in `wwwroot`; the standalone package
does not contain the Prisma CLI, schema or seed source, so `npx` may download
an unpinned Prisma version.

## 4. Verify environment variables without printing secrets

```bash
test -n "$DATABASE_URL" && echo "DATABASE_URL is set" || echo "DATABASE_URL is missing"
test -n "$INITIAL_USER_EMAIL" && echo "INITIAL_USER_EMAIL is set" || echo "INITIAL_USER_EMAIL is missing"
```

If `DATABASE_URL` is missing, add it in:

```text
App Service "Contribo" -> Settings -> Environment variables
```

Then restart the app or reopen SSH and check again.

If `INITIAL_USER_EMAIL` is missing, either add it as an App Service environment
variable or supply it inline in the seed command below.

## 5. Run the seed

If `INITIAL_USER_EMAIL` is already set in App Service:

```bash
node seed.mjs
```

If it is not set:

```bash
INITIAL_USER_EMAIL="initial-admin@example.com" node seed.mjs
```

Replace `initial-admin@example.com` with the real initial administrator email.

Expected output includes seed steps for:

- Roles
- Regions
- Initial allowed user
- Event roles
- HR warning types
- Member statuses
- Positions

It should finish with:

```text
All seed data completed
```

## 6. Verify idempotency the first time

Run the seed a second time:

```bash
node seed.mjs
```

The second run should also succeed and mostly report records as already
existing. That proves routine seeding is safe to repeat.

Do not test with a different `INITIAL_USER_EMAIL` unless you intend to grant
that address the initial roles. The initial user receives `QIRVEX`, `ADMIN`
and `REGULAR`.

## Migrations warning

The GitHub Actions workflow no longer runs production migrations. That is
intentional while PostgreSQL is private on the VNet and no VNet-reachable
database runner/job exists.

`node seed.mjs` does not replace:

```bash
npx prisma migrate deploy
```

For a fresh database or schema change, apply migrations first from a location
that can reach PostgreSQL, such as:

- a trusted self-hosted GitHub runner inside/peered to the VNet;
- an Azure Container Apps Job inside the VNet;
- a future database-tools artifact containing pinned Prisma CLI, schema,
  migrations and `seed.mjs`;
- temporarily, the old `/tmp` Prisma install over App Service SSH.

After migrations, deploy the app and run `node seed.mjs` from
`/home/site/wwwroot`.

## Private versus public database

This SSH method works with a private VNet database because App Service can
reach it through VNet integration/private endpoint DNS.

It also works if PostgreSQL uses public access, provided the PostgreSQL
firewall allows App Service to connect. Public access is not required for
seeding and is not recommended just to make GitHub-hosted CI reach production.

## Troubleshooting

### `seed.mjs: No such file or directory`

The deployed standalone package does not contain the compiled seed. Check that
`package.json` build runs `build:seed`, workflow package validation requires
`seed.mjs`, and the latest deployment completed.

### `INITIAL_USER_EMAIL is not set`

Set it in App Service environment variables or inline:

```bash
INITIAL_USER_EMAIL="initial-admin@example.com" node seed.mjs
```

### Prisma `P1001: Can't reach database server`

The machine running the seed cannot reach PostgreSQL.

From App Service SSH, check:

- App Service VNet integration is enabled.
- PostgreSQL private endpoint/access is configured for the same/peered VNet.
- Private DNS zone is linked to the VNet.
- `DATABASE_URL` host and database name are correct.
- If PostgreSQL is public, its firewall allows App Service outbound IPs or
  Azure services.

From GitHub-hosted CI with a private VNet database, `P1001` is expected. Use
App Service SSH for seeding or add a VNet-reachable database runner/job.

### Relation/table does not exist

Migrations have not been applied to that database. Apply migrations from a
VNet-reachable location first, then rerun:

```bash
cd /home/site/wwwroot
node seed.mjs
```

### `npx` tries to install Prisma in `wwwroot`

Stop and use `node seed.mjs`. The standalone runtime package intentionally
does not contain the full repository or Prisma CLI.
