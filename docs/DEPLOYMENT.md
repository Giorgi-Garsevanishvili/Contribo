# Contribo Deployment Guide

This document describes how to deploy Contribo to a production environment. It covers the requirements shared by all hosting providers and gives an Azure App Service deployment example.

Contribo is a Next.js application using TypeScript, PostgreSQL, Prisma, and Auth.js. The organisation operating an instance is responsible for providing and maintaining its hosting infrastructure, database, authentication credentials, and production configuration.

## 1. Deployment architecture

A production deployment requires:

- **Application hosting:** a Node.js-compatible environment capable of running the Next.js production server.
- **Database:** a reachable PostgreSQL database.
- **Authentication:** the credentials and callback URLs required by the Auth.js providers configured by the instance operator.
- **Environment configuration:** production secrets and application settings.
- **HTTPS:** a valid HTTPS endpoint for users and authentication callbacks.

The application and database may be hosted by the same provider or by separate providers. They do not need to use the original author's cloud accounts or infrastructure.

## 2. Prerequisites

Before deploying, prepare:

- A copy of the Contribo source code.
- A supported Node.js version compatible with the project's `package.json` and deployment configuration.
- npm.
- A PostgreSQL database and its connection details.
- Production authentication-provider credentials.
- A domain name and HTTPS configuration, if using a custom domain.
- A secure way to store production secrets.

Use the Node.js version specified by the repository configuration. Do not assume that the version installed on a developer's machine is the version used in production.

## 3. Configure the application

### 3.1 Environment variables

Create the production environment configuration in the hosting provider's secure configuration system. Do not commit production `.env` files or secrets to source control.

At minimum, configure:

| Variable                | Purpose                                                                                                                                                               |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`          | PostgreSQL connection string used by Prisma.                                                                                                                          |
| `AUTH_SECRET`           | Secret used by Auth.js to protect authentication-related data. Generate a unique, strong value for each production instance.                                          |
| Auth provider variables | Client IDs, client secrets, API keys, or other credentials required by the authentication providers enabled in the application.                                       |
| Public application URL  | The canonical HTTPS URL used by the application and authentication configuration, using the variable name expected by the installed Auth.js version and project code. |

The exact authentication variable names depend on the Auth.js version and providers configured in the repository. Check the project's Auth.js configuration and provider documentation before setting them.

For a PostgreSQL connection that requires TLS, use the connection options required by the database provider. For example:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require"
```

Replace every placeholder with the values for the target environment. Do not use this example as a real credential.

If the application uses `NEXT_PUBLIC_*` variables, remember that Next.js may embed their values into browser-side assets during the build. Set them to the correct production values before building, and never put secrets in `NEXT_PUBLIC_*` variables.

### 3.2 Authentication provider configuration

For every enabled sign-in provider:

1. Register the production application URL with the provider.
2. Configure the exact callback or redirect URL required by the provider and the project's Auth.js configuration.
3. Store the provider's client ID and secret in the hosting platform's secret configuration.
4. Confirm that the provider permits the production domain and HTTPS callback.
5. Test sign-in, sign-out, and the relevant account flows after deployment.

Do not reuse development callback URLs in production.

## 4. Prepare the production build

From the repository root:

```bash
npm ci
npm run third-party
npx prisma generate
npm run build
```

`npm ci` installs the exact dependency versions recorded in the lockfile. `prisma generate` generates the Prisma Client required by the application.

Contribo's Prisma configuration may be defined in `prisma.config.ts`. Ensure that the production build environment has the configuration required by the installed Prisma version.

### 4.1 Next.js standalone output

For deployments using the Next.js standalone output mode, make sure the application is configured to produce standalone output in `next.config.*`:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
};

module.exports = nextConfig;
```

Adapt the syntax to the module format already used by the repository; do not replace the existing configuration without merging its current settings.

After building, the standalone deployment package must include:

- The contents of `.next/standalone`.
- `.next/static`, copied into `.next/standalone/.next/static`.
- `public`, copied into `.next/standalone/public`, if the project has a `public` directory.

Start the standalone server from the standalone package directory:

```bash
node server.js
```

The standalone server listens on the port provided by the hosting environment, typically through the `PORT` environment variable.

If the project is not configured for standalone output, use the production start command defined by the repository's `package.json` instead. Do not mix the standard Next.js start procedure with the standalone server procedure.

## 5. Database deployment and migrations

The production database must exist and be reachable before the application is expected to serve requests.

Apply committed production migrations using:

```bash
npx prisma migrate deploy
```

Run this command as a controlled deployment step, using the production `DATABASE_URL`. The machine or deployment runner executing it must be able to connect to the production database.

**Do not use the following commands against production:**

```bash
npx prisma migrate dev
npx prisma migrate reset
npx prisma db push
```

These are development or schema-management commands and are not substitutes for the production migration process.

Additional guidance:

- Commit migration files to source control.
- Review migrations before deploying them.
- Back up important production data before changes that may affect stored data.
- Avoid running migrations concurrently from multiple application instances.
- If the database is private-network-only, run migrations from a deployment runner or environment that has network access to that database.
- Do not seed production automatically unless a reviewed, intentionally designed production seeding process is required.

## 6. Deploying to Azure App Service

The following is an example of a deployment using separate Azure resources:

- **Azure App Service:** hosts the Next.js application.
- **Azure Database for PostgreSQL Flexible Server:** hosts the PostgreSQL database.

- **AZURE VNet Version Seeding** see: [Azure App Service SSH (Vnet)](AZURE_APP_SERVICE_SSH_SEEDING.md)

An example Contribo environment previously considered uses a Linux App Service with Node.js 24 and a PostgreSQL Flexible Server. Choose the App Service plan, database compute tier, storage, availability, and region according to the organisation's expected usage and budget; the example is not a minimum production sizing recommendation.

### 6.1 Create and configure the resources

1. Create an Azure App Service using Linux and a Node.js runtime compatible with the repository.
2. Create an Azure Database for PostgreSQL Flexible Server, or select an existing PostgreSQL server.
3. Create a dedicated database and database user for the Contribo instance.
4. Configure database networking so the App Service and the migration runner can reach PostgreSQL. Prefer private connectivity where the organisation's network design supports it.
5. Configure TLS for database connections.
6. Enable HTTPS for the application.
7. Configure the App Service application settings with the production environment variables described above.

For a database connection requiring TLS, the connection string may use:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require"
```

Use the hostname, database name, username, password, and TLS requirements supplied by Azure. Never place the actual connection string in this documentation or in source control.

### 6.2 Configure the application runtime

For a Next.js standalone deployment:

1. Build the application with standalone output enabled.
2. Package `.next/standalone` together with `.next/static` and `public` as described in Section 4.1.
3. Deploy the resulting package to App Service.
4. Configure the startup command to run:

   ```bash
   node server.js
   ```

5. Ensure the server listens on the port supplied by App Service.
6. Confirm that the deployed package contains the generated Prisma Client and all runtime files required by the application.

Do not configure App Service to run `npm start` unless the deployed package actually contains the dependencies and scripts required by that command. A standalone package is intended to run using its generated `server.js`.

Avoid relying on App Service/Oryx to rebuild the application if the deployment workflow already builds and packages the standalone output. Use one clearly defined build process.

### 6.3 Deploy migrations

Run the production migration command from a runner or environment that can access the PostgreSQL server:

```bash
npx prisma migrate deploy
```

If GitHub-hosted runners cannot access a private PostgreSQL endpoint, run the migration from an appropriately network-connected deployment environment. Do not make a private database publicly accessible solely to simplify deployment.

### 6.4 Continuous deployment

A CI/CD workflow can automate the following steps:

1. Check out the intended source revision.
2. Set up the configured Node.js version.
3. Install dependencies with `npm ci`.
4. Generate third party notices.
5. Generate Prisma Client.
6. Run the project's automated checks and production build.
7. Package the standalone application, including static and public assets.
8. Run reviewed database migrations from a network-connected environment.
9. Deploy the application package to App Service.
10. Perform a post-deployment health check.

Use GitHub Actions or another CI/CD system with short-lived, least-privilege deployment credentials where supported. For Azure, workload identity federation (OIDC) is preferable to storing a long-lived Azure client secret in repository secrets.

Keep database credentials and authentication secrets in the hosting platform's secure settings or a dedicated secret manager. Restrict who can view or change production settings.

## 7. Other hosting environments

Contribo is not limited to Azure. The same application and database requirements apply to other providers.

### Virtual private server

A VPS deployment typically requires:

- A supported Node.js runtime.
- A process manager or service manager to keep the application running.
- A reverse proxy such as Nginx or an equivalent ingress.
- HTTPS certificate management.
- A reachable PostgreSQL database.
- Secure environment-variable and secret management.
- A deployment process for application updates and Prisma migrations.

Run the production application as a dedicated, non-root operating-system user where practical.

### Container-based hosting

A container deployment should:

- Build the application in a reproducible build stage.
- Include the standalone server and required static/public assets.
- Provide runtime configuration through environment variables or secret mounts.
- Expose the application port expected by the hosting platform.
- Run database migrations as a controlled release step, not independently in every application replica.
- Use a persistent, managed PostgreSQL service or an appropriately operated database.

The container image must not contain production secrets.

### Other managed application platforms

For managed Node.js hosting platforms, configure the Node.js version, build procedure, start command, environment variables, networking, and health checks according to that provider's documentation. Preserve the production migration procedure described in Section 5.

## 8. Post-deployment verification

After deploying, verify the following:

- The application starts successfully and remains available.
- The production URL uses HTTPS.
- The application can connect to PostgreSQL.
- Prisma Client is available at runtime.
- All pending production migrations have been applied successfully.
- Sign-in and sign-out work with the production authentication providers.
- Authentication callback URLs use the production domain.
- Core application pages and workflows work as expected.
- Application logs do not expose passwords, tokens, connection strings, or personal data.
- Backups are configured and the organisation understands how to restore them.

Test the application using an appropriate non-administrator account as well as an administrator account.

## 9. Updates and rollback

For each release:

1. Review the code and migration changes.
2. Ensure a recoverable database backup exists before risky database changes.
3. Build and test the release.
4. Apply migrations using `prisma migrate deploy`.
5. Deploy the application.
6. Verify the application and authentication flows.

Application rollback does not automatically reverse database migrations. Prefer backward-compatible, staged database changes so the previous application version can continue operating during a rollback.

Do not run `prisma migrate reset` to roll back a production deployment.

## 10. Operations and security

The organisation operating the instance is responsible for:

- Monitoring application availability, errors, and resource usage.
- Maintaining and patching the hosting environment and database.
- Managing access to production infrastructure.
- Rotating credentials when required.
- Configuring database and application backups and periodically testing restoration.
- Defining data retention and deletion procedures.
- Maintaining appropriate privacy notices and access controls.
- Reviewing security updates for the application and its dependencies.

Never commit production credentials, private keys, database dumps, or real user data to the repository.

For vulnerability reporting, follow the process described in [SECURITY.md](../SECURITY.md).

## 11. Troubleshooting

### Application does not start

- Check the hosting platform's application and startup logs.
- Confirm that the configured Node.js runtime is compatible with the project.
- Verify that the deployment package contains the expected server entry point.
- For standalone deployments, confirm that the startup command is `node server.js` and that the package includes `.next/static` and `public` where applicable.
- Confirm that the application listens on the port supplied by the hosting environment.

### `next: not found`

This can occur when a deployment runs `npm start` but the deployed package does not contain the dependencies needed by that script. For a standalone deployment, deploy the complete standalone package and use `node server.js`.

### Database connection fails

- Verify `DATABASE_URL` and its URL encoding.
- Confirm that the database server is running and accepts connections.
- Check firewall rules, private networking, DNS, and outbound connectivity.
- Confirm that the database user has the required permissions.
- Check whether the provider requires TLS and the appropriate connection options.

### Prisma Client or migrations fail

- Confirm that `npx prisma generate` ran during the build.
- Confirm that the Prisma configuration and schema are included in the build process as required by the installed Prisma version.
- Run `npx prisma migrate deploy` from an environment that can reach the production database.
- Review the deployment logs for the specific Prisma error before changing the database.

---

Contribo is source-available under the PolyForm Noncommercial License 1.0.0. Each organisation deploying Contribo is responsible for ensuring that its use and operation comply with the applicable licence and its own legal and security obligations. See [LICENSE](../LICENSE).
