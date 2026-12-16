# Security Policy

## Project Status

Contribo is under active development.

The project does not currently claim formal security
certification or guaranteed long-term support.

## Reporting Security Vulnerabilities

Please do not report security vulnerabilities through
public GitHub issues or discussions.

Use GitHub Private Vulnerability Reporting if enabled.

Reports should include:

- A description of the vulnerability.
- The affected component.
- Steps to reproduce the issue.
- Potential impact.
- Suggested mitigation, if known.

Do not include real user information, passwords,
access tokens, or production secrets.

## Disclosure

Please allow the maintainer reasonable time to
investigate and address a reported vulnerability
before public disclosure.

## Security Recommendations

Operators deploying Contribo should:

- Use unique production secrets.
- Use HTTPS.
- Restrict database access to trusted networks.
- Keep dependencies and runtime versions updated.
- Protect OAuth credentials.
- Use least-privilege access controls.
- Maintain database backups.
- Monitor application and database errors.
- Protect administrative accounts.
- Review user permissions regularly.
- Avoid exposing sensitive information in logs.

## Deployment Responsibility

Each organisation operating its own installation
is responsible for securing its infrastructure,
database, credentials, backups, and user data.

The project maintainer does not control independently
operated deployments.
