import { serve } from '../_shared/serve.ts';

import { createClientFromRequest } from '../_shared/supabaseShim.ts';

const API = 'https://api.github.com';
const MAX_ARCHIVE_BYTES = 100 * 1024 * 1024;
const BRANCH_RE = /^[A-Za-z0-9._/-]{1,120}$/;
const REPO_RE = /^[A-Za-z0-9._-]{1,100}\/[A-Za-z0-9._-]{1,100}$/;
const TOKEN_RE = /^[A-Za-z0-9_-]{20,255}$/;

function headers(token) {
  return {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    Authorization: `Bearer ${token}`,
    'User-Agent': 'MyApps-Converter',
  };
}

/** The signed-in user's own GitHub connection, if they made one. */
async function currentAccount(base44) {
  const page = await base44.entities.GithubAccount.filter({}, { limit: 1 });
  return (page?.items || [])[0] || null;
}

/**
 * Each user's own GitHub account: connect, list repositories and branches, and
 * package the chosen branch as an archive the runner downloads once.
 */
async function handler(req) {
  try {
    const base44 = await createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((error) => (error.status === 401 ? null : Promise.reject(error)));
    if (!user) return Response.json({ error: 'Please sign in to build from GitHub.' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = String(body.action || 'status');

    if (action === 'status') {
      const account = await currentAccount(base44);
      if (!account) return Response.json({ connected: false });
      return Response.json({
        connected: true,
        login: account.login,
        name: account.name || '',
        avatar_url: account.avatar_url || '',
      });
    }

    if (action === 'connect') {
      const token = String(body.token || '').trim();
      if (!TOKEN_RE.test(token)) {
        return Response.json({ error: 'That does not look like a GitHub token. Copy the whole value.' });
      }

      const profileResponse = await fetch(`${API}/user`, {
        headers: headers(token),
        signal: AbortSignal.timeout(15000),
      });
      if (!profileResponse.ok) {
        return Response.json({
          error:
            profileResponse.status === 401
              ? 'GitHub rejected that token. Create a new one and copy it again.'
              : `GitHub responded ${profileResponse.status} while checking the token.`,
        });
      }
      const profile = await profileResponse.json().catch(() => ({}));
      const login = String(profile.login || '');
      if (!login) return Response.json({ error: 'GitHub did not return an account for that token.' });

      const record = {
        login,
        name: String(profile.name || ''),
        avatar_url: String(profile.avatar_url || ''),
        token,
      };
      const account = await currentAccount(base44);
      const saved = account
        ? await base44.entities.GithubAccount.update(account.id, record)
        : await base44.entities.GithubAccount.create(record);

      return Response.json({
        connected: true,
        login: saved.login,
        name: saved.name || '',
        avatar_url: saved.avatar_url || '',
      });
    }

    if (action === 'disconnect') {
      const page = await base44.entities.GithubAccount.filter({}, { limit: 20 });
      await Promise.all((page?.items || []).map((record) => base44.entities.GithubAccount.delete(record.id)));
      return Response.json({ connected: false });
    }

    const account = await currentAccount(base44);
    if (!account?.token) {
      return Response.json({ error: 'Connect your GitHub account to load your repositories.' });
    }
    const token = account.token;

    if (action === 'repos') {
      const response = await fetch(
        `${API}/user/repos?per_page=100&sort=updated&affiliation=owner%2Ccollaborator`,
        { headers: headers(token), signal: AbortSignal.timeout(20000) }
      );
      if (!response.ok) {
        const hint =
          response.status === 401
            ? 'That token has expired or was revoked — paste a new one.'
            : response.status === 403 || response.status === 404
              ? 'The token is valid but cannot read your repositories. For a fine-grained token, allow access to the repositories you want to build.'
              : '';
        return Response.json({
          error: `GitHub responded ${response.status} while listing your repositories. ${hint}`.trim(),
        });
      }
      const listed = await response.json().catch(() => []);
      const repos = (Array.isArray(listed) ? listed : [])
        .map((entry) => ({
          full_name: String(entry?.full_name || ''),
          private: Boolean(entry?.private),
          default_branch: String(entry?.default_branch || ''),
          updated_at: String(entry?.updated_at || ''),
        }))
        .filter((entry) => REPO_RE.test(entry.full_name));

      return Response.json({ login: account.login, repos });
    }

    const repo = String(body.repo || '').trim();
    if (!REPO_RE.test(repo)) {
      return Response.json({ error: 'Choose the repository you want to compile.' });
    }

    if (action === 'branches') {
      const response = await fetch(`${API}/repos/${repo}/branches?per_page=100`, {
        headers: headers(token),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) {
        return Response.json({
          error:
            response.status === 404
              ? `The token cannot see ${repo}. Give it access to that repository and try again.`
              : `GitHub responded ${response.status} for ${repo}.`,
        });
      }
      const listed = await response.json().catch(() => []);
      const branches = [
        ...new Set(
          (Array.isArray(listed) ? listed : [])
            .map((entry) => entry?.name)
            .filter((name) => typeof name === 'string' && name.length > 0)
        ),
      ];

      const detailResponse = await fetch(`${API}/repos/${repo}`, {
        headers: headers(token),
        signal: AbortSignal.timeout(15000),
      });
      const detail = detailResponse.ok ? await detailResponse.json().catch(() => ({})) : {};
      const defaultBranch = String(detail?.default_branch || branches[0] || '');

      return Response.json({ branches, default_branch: defaultBranch });
    }

    if (action !== 'archive') {
      return Response.json({ error: 'That GitHub action is not supported.' });
    }

    const branch = String(body.branch || '').trim();
    if (!BRANCH_RE.test(branch) || branch.includes('..')) {
      return Response.json({ error: 'Choose the branch you want to compile.' });
    }

    const archiveResponse = await fetch(`${API}/repos/${repo}/zipball/${branch}`, {
      redirect: 'follow',
      signal: AbortSignal.timeout(90000),
      headers: headers(token),
    });
    if (!archiveResponse.ok) {
      return Response.json({
        error: `GitHub could not package the ${branch} branch of ${repo} (${archiveResponse.status}).`,
      });
    }

    const bytes = new Uint8Array(await archiveResponse.arrayBuffer());
    if (bytes.byteLength === 0) {
      return Response.json({ error: 'GitHub returned an empty archive for that branch.' });
    }
    if (bytes.byteLength > MAX_ARCHIVE_BYTES) {
      return Response.json({ error: 'That branch archives to more than 100 MB — compile a built site instead.' });
    }

    const file = new File([bytes], 'repository.zip', { type: 'application/zip' });
    const uploaded = await base44.asServiceRole.integrations.Core.UploadPrivateFile({ file });
    const fileUri = uploaded?.file_uri;
    if (!fileUri) {
      return Response.json({ error: 'The repository archive could not be stored.' }, { status: 500 });
    }

    // Signed here because the archive was stored with the service role.
    const signed = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({
      file_uri: fileUri,
      expires_in: 3600,
    });
    if (!signed?.signed_url) {
      return Response.json({ error: 'The repository archive link could not be created.' }, { status: 500 });
    }

    return Response.json({ zip_url: signed.signed_url, size: bytes.byteLength, repo, branch });
  } catch (error) {
    return Response.json({ error: error.message || 'GitHub could not be read.' }, { status: 500 });
  }
}
serve(handler);
