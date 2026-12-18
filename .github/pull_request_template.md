## What changed

<!-- One or two sentences: what this pull request does and why. -->

## Security checklist

- [ ] No secrets, tokens, keys, or signing credentials are committed (no `.env`, `*.pem`, `*.p12`, `*.mobileprovision`, keystores).
- [ ] No new `VITE_` variable holds a secret — every `VITE_*` value is compiled into the public browser bundle.
- [ ] Every new input is validated: user input, request bodies, query strings, and anything read from an entity or an external API.
- [ ] Server-only values (service role key, GitHub token, Cloudflare token, webhook secret) stay in a function and never reach the browser.
- [ ] The CodeQL check on this pull request is passing.

## Verification

<!-- How you checked the change: the page or route you loaded, the command you ran, the test that covers it. -->
