# Security policy

## Supported versions

| Version | Supported |
|---|---|
| 0.19.x | Yes |
| Older | No |

Only the latest minor release receives security fixes. Upgrade before reporting.

## Reporting a vulnerability

Do not open a public issue for a security problem.

Report it privately through [GitHub security advisories](https://github.com/thzero/library_server_logger_winston/security/advisories/new). Include:

- the version of `@thzero/library_server_logger_winston` affected
- a description of the problem and its impact
- steps or code to reproduce it

You should get an acknowledgment within 7 days. Once a fix is released the advisory is published with credit to the reporter, unless you ask otherwise.

## Deployment notes

- Credential fields (authorization, cookies, API keys, tokens, passwords, secrets, private keys) are redacted from logged data by default. Add app-specific fields, such as `email`, with `logging.redact.add`. Keep `logging.redact.enabled` on outside local development.
- The syslog transport defaults to plaintext, unauthenticated `udp4`. Set `logging.external.options.protocol` to `tls4` when the collector is not on the local host.
