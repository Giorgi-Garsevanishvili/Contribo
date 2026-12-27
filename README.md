# Contribo

Contribo is an organisational management platform designed to
coordinate events, roles, user participation, and contributions.

The project aims to simplify organisational collaboration,
automate routine processes such as feedback collection and
notifications, and maintain structured records of activities.

## Project Status

Contribo is under active development.

## Technology Stack

- **Framework:** Next.js
- **Language:** TypeScript
- **Database:** PostgreSQL
- **ORM:** Prisma
- **Authentication:** Auth.js
- **Package manager:** npm

## Deployment

Contribo is designed to be deployed on infrastructure selected
by the organisation operating the application.

Possible hosting environments include:

- Cloud application hosting platforms
- Virtual private servers
- Container-based infrastructure
- Self-hosted environments

The project does not require the use of the original author's
cloud accounts or infrastructure.

See the deployment documentation for general requirements
and provider-specific instructions.

## Getting Started

### Requirements

- Node.js (compatible with the project configuration)
- npm
- PostgreSQL
- Git

### Installation

Clone the repository:

```bash
git clone <REPOSITORY_URL>
cd Contribo
```

Install dependencies:

```bash
npm ci
```

Create third party notices:

```bash
node scripts/generate-third-party-notices.mjs
```

Create your environment file:

```bash
cp .env.example .env
```

Configure your database and authentication credentials.

Generate the Prisma client:

```bash
npx prisma generate
```

Apply development migrations:

```bash
npx prisma migrate dev
```

Seed the development database:

- **FOR AZURE VNET VERSION SEED** see: [VNET VERSION SEED](docs/AZURE_APP_SERVICE_SSH_SEEDING.md)

```bash
npx prisma db seed
```

Start the development server:

```bash
npm run dev
```

### Production

Production deployment requires a configured database,
authentication providers, environment variables, and
a suitable Node.js hosting environment.

See [Deployment](docs/DEPLOYMENT.md).

## Documentation

| Document   | Description                      |
| ---------- | -------------------------------- |
| Deployment | General deployment requirements  |
| Security   | Security practices and reporting |
| License    | License                          |

## Security

Please read [SECURITY.md](SECURITY.md) before reporting
security vulnerabilities.

Do not publish credentials, production configuration,
private keys, or sensitive user data.

## Privacy and Data Protection

Contribo may process personal information, including user
accounts, organisational membership, event participation,
and feedback.

Organisations operating the platform are responsible for
assessing their legal obligations, privacy notices, data
retention, access controls, and deletion procedures.

The presence of database deletion fields or cascading
relationships does not establish GDPR compliance.

## Licensing

Contribo is source-available under the PolyForm Noncommercial License 1.0.0.
You may use, copy, modify, and distribute Contribo for noncommercial purposes,
including use by non-governmental and other noncommercial organisations for their internal activities.
Commercial use is not permitted under this licence.
For commercial licensing, contact Giorgi Garsevanishvili.

The Contribo name and logo may be used to identify and operate an unmodified deployment of the original Contribo project. However, the PolyForm Noncommercial License does not grant permission to use the Contribo name, logo, or branding to imply official endorsement, affiliation, or ownership of modified versions, forks, or independently developed products. Such uses require prior written permission from the copyright holder.

Third-party dependencies remain under their own licences.

See [LICENSE](LICENSE) for further information.

## Author

Giorgi Garsevanishvili
