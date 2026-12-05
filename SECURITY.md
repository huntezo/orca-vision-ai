# Security and data handling

ORCA Vision AI is experimental. Public source code is not evidence that a deployed instance is secure or appropriate for clinical use.

## Reporting a vulnerability

Do not post credentials, patient information, or exploit details in a public issue. Use GitHub private vulnerability reporting if available. Otherwise contact the maintainer through a contact route on their GitHub profile and ask for a private channel before sending sensitive details. No response-time commitment is currently offered.

## Development rules

- Keep local environment files out of Git. Use `.env.example` for placeholders.
- Frontend `VITE_*` values are exposed to browsers. Only use public/publishable configuration there.
- Keep service-role credentials and AI provider secrets server-side.
- Never commit patient images, identifying DICOM metadata, private reports, exports, or database backups.
- Use synthetic or properly licensed and de-identified development examples.
- Review data flows before sending medical information to external AI providers.
- Independently verify authorization and storage policies before deploying a backend.

Removing a committed secret from the latest version does not remove it from history. Revoke or rotate it and assess exposure before publishing.
