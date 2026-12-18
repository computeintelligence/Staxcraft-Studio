# Security policy

## Reporting a vulnerability

Please report security issues **privately** — do not open a public issue, pull
request, or discussion for a vulnerability.

Use GitHub's private vulnerability reporting on this repository:
**Security → Advisories → Report a vulnerability**.

Include what you can:

- the affected page, function, or file,
- the steps to reproduce it,
- the impact you believe it has,
- any proof of concept, log excerpt, or request you used.

Never include real credentials, customer data, or other people's personal
information in a report — describe them instead.

## What to expect

| Stage | Target |
| --- | --- |
| We acknowledge your report | within 3 business days |
| We confirm the issue and its severity | within 10 business days |
| We ship a fix for a confirmed high or critical issue | within 30 days |
| We publish an advisory once a fix is available | after the fix ships |

We will keep you updated at each stage and credit you in the advisory unless you
ask us not to.

## Supported versions

This is a continuously deployed web application, so only the current
deployment — the `main` branch as deployed on Netlify — receives security fixes.
Older commits, forks, and self-hosted copies are not supported.

## Scope

In scope: this repository's source (the Vite/React app in `src/`, the Supabase
edge functions in `supabase/functions/`, the Cloudflare worker in
`cloudflare/edge-router`, and `services/`), and the deployed site.

Out of scope: vulnerabilities in third-party services (Supabase, Netlify,
GitHub, Cloudflare), findings that need a compromised device or account,
missing hardening headers with no demonstrated impact, and automated scanner
output without a reproducible path.

## Secrets in the repository

If you find a credential committed to this repository, report it privately as
above instead of opening an issue. `VITE_*` values are compiled into the browser
bundle and are public by design; they are only a finding when they carry a
private key, a service-role key, or a token that grants write access.
