# Contributing to Contribo

Contribo is an internal management platform for non-profit organisations
(volunteers, events, roles, and contribution records). Contributions are
welcome — please read this first.

## Contributor License Agreement

Contribo is licensed under the PolyForm Noncommercial License 1.0.0, and the
maintainer may also offer it under other (including commercial) terms.

Before your first contribution can be merged, you must agree to the
[Contributor License Agreement](CLA.md). It is short: you keep the copyright
in your code, and you grant the maintainer the right to use and relicense
your contribution as part of Contribo under any terms.

To agree, comment on your pull request:

> I have read and agree to the Contribo Contributor License Agreement.

Contributions without this agreement cannot be merged.

## Before you start

- For anything bigger than a small fix, open an issue first to discuss the
  change, so you don't build something that won't be merged.
- Contribo handles personal data (member records, ratings, HR cases). Never
  commit real personal data, credentials, tokens, or production database
  content — use demo/seed data only in code, tests, screenshots, and issues.
- Follow the existing code style and architecture (Next.js, TypeScript,
  Prisma, Tailwind). Match the patterns already in the codebase rather than
  introducing new ones without discussion.

## Pull requests

- Keep pull requests focused: one change per PR.
- Describe what changed and why, and how you tested it.
- Make sure the project builds and existing checks pass before requesting
  review.
- If your change adds or removes dependencies, say so in the PR description
  (third-party licence notices are regenerated from the lockfile).

## Licence

By contributing, you agree that your contribution is provided under the
terms of the [Contributor License Agreement](CLA.md). Contribo itself is
licensed under the PolyForm Noncommercial License 1.0.0 — see
[LICENSE](LICENSE).
