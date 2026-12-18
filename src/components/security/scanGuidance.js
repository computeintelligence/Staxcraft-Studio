/**
 * Why a scan read failed and the shortest way out of it.
 *
 * The function answers with one of these `state` values; the page turns the
 * matching entry into "what this means" and numbered fix steps, so the reader
 * never sees a bare error sentence.
 */
export const SCAN_GUIDANCE = {
  not_connected: {
    title: 'GitHub is not connected',
    meaning:
      'Code scanning alerts live inside GitHub. Without a saved token this page has no way to read them, so it cannot show findings.',
    steps: [
      'Create a personal access token on GitHub with the repo scope, plus security_events so it can read code scanning.',
      'Paste it into the connect card on this page and press Connect GitHub.',
      'Choose a repository once the account is linked.',
    ],
    docs: { label: 'Create a token with the right scopes', href: 'https://github.com/settings/tokens/new?scopes=repo,security_events' },
  },
  not_enabled: {
    title: 'Code scanning is not switched on for this repository',
    meaning:
      'GitHub only stores code scanning alerts when a scanner actually runs on the repository. Until one does, the alert list is empty no matter who reads it.',
    steps: [
      'Open the repository on GitHub, then Settings → Code security.',
      'Under CodeQL analysis press Set up → Default, confirm the languages GitHub detected and save.',
      'Wait for the first scan to finish (a few minutes on a small repository), then press Refresh here.',
      'Using another scanner? Upload its SARIF report with the github/codeql-action/upload-sarif step instead — those findings appear in the same list.',
    ],
    docs: {
      label: 'GitHub: configuring default setup',
      href: 'https://docs.github.com/en/code-security/code-scanning/enabling-code-scanning/configuring-default-setup-for-code-scanning',
    },
  },
  missing_scope: {
    title: 'The saved token cannot read code scanning alerts',
    meaning:
      'The token is valid, but GitHub refused the request because the token has no permission for code scanning. Alerts need more than the repo scope.',
    steps: [
      'Open GitHub → Settings → Developer settings → Personal access tokens.',
      'Classic token: tick security_events (keep repo as well). Fine-grained token: Repository permissions → Code scanning alerts → Read-only.',
      'Save the token, then paste it into the replace card below and press Connect GitHub.',
      'Choose the repository again to read the alerts with the new permission.',
    ],
    docs: { label: 'GitHub: code scanning alerts API', href: 'https://docs.github.com/en/rest/code-scanning/code-scanning' },
  },
  token_rejected: {
    title: 'GitHub rejected the saved token',
    meaning:
      'The token was revoked, expired or regenerated, so GitHub no longer accepts it. Nothing about the repository is wrong.',
    steps: [
      'Create a new token with the repo and security_events scopes.',
      'Paste it into the replace card below and press Connect GitHub.',
      'Choose the repository again to reload its alerts.',
    ],
    docs: { label: 'Open your GitHub tokens', href: 'https://github.com/settings/tokens' },
  },
  rate_limited: {
    title: 'GitHub is rate limiting this account',
    meaning:
      'Too many requests arrived in a short window. GitHub counts them per account and refuses until the window resets; the alerts are not lost.',
    steps: [
      'Wait for the window to reset — usually a few minutes, at most an hour — then press Refresh.',
      'Avoid pressing Refresh repeatedly while it is limited; each refused call still counts against the limit.',
    ],
    docs: { label: 'GitHub: rate limits', href: 'https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api' },
  },
  invalid_repo: {
    title: 'No repository was chosen',
    meaning: 'Alerts belong to one repository at a time, so the page needs to know which one to read.',
    steps: ['Pick a repository from the list above.'],
    docs: null,
  },
  failed: {
    title: 'GitHub could not be read',
    meaning:
      'The request did not complete — GitHub returned an unexpected status, or the app could not reach the function that reads the alerts.',
    steps: [
      'Press Refresh once; a dropped request usually succeeds on the next try.',
      'Confirm the repository still exists and that the connected account can open it on GitHub.',
      'If GitHub itself is having an incident, wait for it to recover and read the alerts again.',
    ],
    docs: { label: 'GitHub status', href: 'https://githubstatus.com' },
  },
};

/** A refusal without a known state still gets the generic recovery steps. */
export function guidanceFor(state) {
  return SCAN_GUIDANCE[state] || SCAN_GUIDANCE.failed;
}

/** States where pasting a fresh token is the actual fix. */
export const TOKEN_STATES = new Set(['token_rejected', 'missing_scope', 'not_connected']);
