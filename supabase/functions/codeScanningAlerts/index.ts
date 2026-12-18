import { serve } from '../_shared/serve.ts';
import { createClientFromRequest } from '../_shared/supabaseShim.ts';

/**
 * Code scanning status for one of the signed-in user's repositories.
 *
 * The GitHub token never leaves this function: the browser sends a repository
 * name, the function reads the token from the user's own GithubAccount record,
 * asks GitHub for the open alerts and returns only a trimmed list.
 */
const API = 'https://api.github.com';
const REPO_RE = /^[A-Za-z0-9._-]{1,100}\/[A-Za-z0-9._-]{1,100}$/;
const SEVERITIES = ['critical', 'high', 'medium', 'low'];
const PER_PAGE = 100;
/** A refresh inside this window reuses the last answer instead of calling GitHub again. */
const CACHE_MS = 5 * 60 * 1000;
/** The rule's help text is a full markdown article; one page of it is enough to explain a fix. */
const MAX_HELP = 8000;
const MAX_TAGS = 12;

const cache = new Map<string, { at: number; payload: Record<string, unknown> }>();

function headers(token: string) {
  return {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    Authorization: `Bearer ${token}`,
    'User-Agent': 'MyApps-Converter',
  };
}

/** GitHub's own rating first, then the rule's default severity. */
function severityOf(alert: Record<string, any>) {
  const level = String(alert?.rule?.security_severity_level || alert?.rule?.severity || '').toLowerCase();
  return SEVERITIES.includes(level) ? level : 'unknown';
}

function trimAlert(alert: Record<string, any>) {
  const rule = alert?.rule || {};
  const instance = alert?.most_recent_instance || {};
  const location = instance.location || {};
  return {
    id: alert?.number ?? null,
    rule: String(rule.id || rule.description || 'Rule'),
    name: String(rule.name || ''),
    description: String(rule.description || ''),
    // The rule's own help article says what the problem is and how to fix it.
    help: String(rule.help || '').slice(0, MAX_HELP),
    helpUri: String(rule.help_uri || ''),
    tags: (Array.isArray(rule.tags) ? rule.tags : []).map((tag: unknown) => String(tag)).slice(0, MAX_TAGS),
    // The message is the finding at this spot, e.g. "This path depends on a user-provided value."
    message: String(instance.message?.text || ''),
    severity: severityOf(alert),
    path: String(location.path || ''),
    line: Number(location.start_line) || null,
    endLine: Number(location.end_line) || null,
    state: String(alert?.state || 'open'),
    tool: String(alert?.tool?.name || ''),
    commit: String(instance.commit_sha || '').slice(0, 7),
    updatedAt: String(alert?.updated_at || ''),
    url: String(alert?.html_url || ''),
  };
}

function countsOf(alerts: ReturnType<typeof trimAlert>[]) {
  const counts = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const alert of alerts) {
    if (alert.severity in counts) counts[alert.severity as keyof typeof counts] += 1;
  }
  return counts;
}

async function handler(req: Request) {
  try {
    const base44 = await createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((error) => (error.status === 401 ? null : Promise.reject(error)));
    if (!user) return Response.json({ error: 'Please sign in to read code scanning alerts.' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const repo = String(body.repo || '').trim();
    if (!REPO_RE.test(repo)) {
      return Response.json({ state: 'invalid_repo', error: 'Choose the repository whose alerts you want to read.' });
    }

    const page = await base44.entities.GithubAccount.filter({}, { limit: 1 });
    const account = (page?.items || [])[0] || null;
    if (!account?.token) {
      return Response.json({
        state: 'not_connected',
        error: 'Connect your GitHub account to read code scanning alerts.',
      });
    }

    const key = `${account.login}:${repo}`;
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_MS) {
      return Response.json({ ...hit.payload, cached: true });
    }

    const response = await fetch(`${API}/repos/${repo}/code-scanning/alerts?state=open&per_page=${PER_PAGE}&sort=updated`, {
      headers: headers(account.token),
      signal: AbortSignal.timeout(20000),
    });

    if (response.status === 404) {
      return Response.json({
        state: 'not_enabled',
        repo,
        error: `Code scanning is not enabled for ${repo}, or this token cannot see it. Turn on CodeQL default setup in the repository's Security settings.`,
      });
    }
    if (response.status === 401) {
      return Response.json({
        state: 'token_rejected',
        repo,
        error: 'GitHub rejected the saved token. Paste a new one to read its alerts.',
      });
    }
    if (response.status === 403 || response.status === 429) {
      // A refused request is either an exhausted quota or a token without the
      // scope that reads code scanning alerts; the headers tell them apart.
      const remaining = response.headers.get('x-ratelimit-remaining');
      const retryAfter = Number(response.headers.get('retry-after')) || 0;
      if (remaining === '0' || retryAfter > 0) {
        return Response.json({
          state: 'rate_limited',
          repo,
          retry_after: retryAfter,
          error: 'GitHub is rate limiting this account. Try again in a few minutes.',
        });
      }
      return Response.json({
        state: 'missing_scope',
        repo,
        error: 'This token cannot read code scanning alerts. Give it the security_events scope (classic token) or Code scanning alerts: read (fine-grained token).',
      });
    }
    if (!response.ok) {
      return Response.json({
        state: 'failed',
        repo,
        error: `GitHub responded ${response.status} while reading the alerts for ${repo}.`,
      });
    }

    const listed = await response.json().catch(() => []);
    const alerts = (Array.isArray(listed) ? listed : []).map(trimAlert);
    const payload = {
      state: 'ok',
      repo,
      alerts,
      counts: countsOf(alerts),
      // A full page means there are probably more alerts than one request returns.
      truncated: alerts.length === PER_PAGE,
    };
    cache.set(key, { at: Date.now(), payload });
    return Response.json(payload);
  } catch (error) {
    return Response.json(
      { state: 'failed', error: error?.message || 'Code scanning alerts could not be read.' },
      { status: 500 }
    );
  }
}

serve(handler);
