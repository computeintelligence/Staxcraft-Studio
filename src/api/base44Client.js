import { supabase, isUnauthorized, refreshSessionOnce } from '@/api/supabaseClient';

/**
 * Data now lives in Supabase. This module keeps the shape the pages already use
 * (`base44.entities.X.filter/create/...`) so the UI needed no rewrite, while the
 * hosted Base44 backend is still reached for the build functions.
 */

const TABLES = {
  Project: 'projects',
  Build: 'builds',
  DesktopBuild: 'desktop_builds',
  BuilderProject: 'builder_projects',
  AIProject: 'ai_projects',
  BuilderFormSubmission: 'builder_form_submissions',
  GithubAccount: 'github_accounts',
  Subscription: 'subscriptions',
  User: 'users',
};

const BUCKET = 'assets';

/**
 * Uploaded files are kept in the bucket that matches what they are:
 * app icons, launch artwork, project archives, or compiled installers.
 */
const UPLOAD_BUCKETS = new Set(['app-icons', 'splash-screens', 'source-archives', 'build-artifacts', 'assets', 'avatars', 'builder-assets']);

/** The signed-in user, stamped on new rows so the owner-only RLS policy accepts them. */
async function currentUserId() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user?.id ?? null;
}

function uploadBucket(bucket) {
  const value = String(bucket || '').trim();
  return UPLOAD_BUCKETS.has(value) ? value : BUCKET;
}

function applyFilters(builder, query) {
  let next = builder;
  Object.entries(query || {}).forEach(([column, value]) => {
    if (value && typeof value === 'object' && Array.isArray(value.$in)) {
      next = next.in(column, value.$in);
    } else if (value === null) {
      next = next.is(column, null);
    } else if (typeof value !== 'object') {
      next = next.eq(column, value);
    }
  });
  return next;
}

function entityApi(table) {
  return {
    async filter(query = {}, options = {}) {
      const limit = options.limit ?? 50;
      const offset = Number(options.cursor || 0) || 0;
      const sort = options.sort || '-created_date';
      const descending = String(sort).startsWith('-');
      const column = String(sort).replace(/^-/, '');

      const request = applyFilters(supabase.from(table).select('*', { count: 'exact' }), query)
        .order(column, { ascending: !descending })
        .range(offset, offset + limit - 1);

      const { data, error, count } = await request;
      if (error) throw error;

      const items = data || [];
      const total = count ?? items.length;
      const hasMore = offset + items.length < total;
      return {
        items,
        total,
        has_more: hasMore,
        next_cursor: hasMore ? String(offset + items.length) : null,
      };
    },

    async count(query = {}) {
      const request = applyFilters(supabase.from(table).select('id', { count: 'exact', head: true }), query);
      const { count, error } = await request;
      if (error) throw error;
      return count ?? 0;
    },

    async get(id) {
      const { data, error } = await supabase.from(table).select('*').eq('id', id).maybeSingle();
      if (error) throw error;
      if (!data) {
        const missing = new Error('Not found');
        missing.status = 404;
        throw missing;
      }
      return data;
    },

    async create(values = {}) {
      const now = new Date().toISOString();
      const row = {
        id: crypto.randomUUID(),
        created_date: now,
        updated_date: now,
        created_by_id: await currentUserId(),
        ...values,
      };
      const { data, error } = await supabase.from(table).insert(row).select().single();
      if (error) throw error;
      return data;
    },

    async update(id, values = {}) {
      const { data, error } = await supabase
        .from(table)
        .update({ ...values, updated_date: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async delete(id) {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (error) throw error;
      return { id };
    },

    subscribe(callback) {
      const channel = supabase
        .channel(`${table}-${Date.now()}-${Math.random().toString(16).slice(2)}`)
        .on('postgres_changes', { event: '*', schema: 'public', table }, (payload) => {
          const type =
            payload.eventType === 'INSERT' ? 'create' : payload.eventType === 'DELETE' ? 'delete' : 'update';
          const record = type === 'delete' ? payload.old : payload.new;
          if (record) callback({ type, data: record });
        })
        .subscribe();
      return () => {
        supabase.removeChannel(channel);
      };
    },
  };
}

const entities = Object.fromEntries(Object.entries(TABLES).map(([name, table]) => [name, entityApi(table)]));

function unauthorized() {
  const error = new Error('Please sign in to continue.');
  error.status = 401;
  return error;
}

const auth = {
  me: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw unauthorized();
    const email = data.user.email || '';
    return {
      id: data.user.id,
      email,
      full_name: data.user.user_metadata?.full_name || email.split('@')[0] || 'Your workspace',
      role: 'user',
    };
  },
  isAuthenticated: async () => Boolean((await supabase.auth.getSession()).data.session),
  logout: async () => {
    await supabase.auth.signOut();
  },
  redirectToLogin: () => {
    window.location.assign('/login');
  },
  setToken: () => {},
  loginWithProvider: async () => {
    throw new Error('Use your email and password to sign in.');
  },
};

const integrations = {
  Core: {
    async UploadPublicFile({ file, bucket }) {
      const target = uploadBucket(bucket);
      const name = String(file?.name || 'upload').replace(/[^\w.-]+/g, '_');
      const path = `${Date.now()}-${name}`;
      const { error } = await supabase.storage
        .from(target)
        .upload(path, file, { upsert: true, contentType: file?.type });
      if (error) throw error;
      const { data } = supabase.storage.from(target).getPublicUrl(path);
      return { file_url: data.publicUrl };
    },
    async CreateFileSignedUrl({ file_uri }) {
      const raw = String(file_uri || '').replace(/^.*\/object\/(?:public|sign)\/[^/]+\//, '');
      const parts = raw.split('/');
      const target = parts.length > 1 ? uploadBucket(parts.shift()) : BUCKET;
      const path = parts.join('/');
      const { data, error } = await supabase.storage.from(target).createSignedUrl(path, 3600);
      if (error) throw error;
      return { signed_url: data.signedUrl };
    },
  },
};

/** Build pipeline functions run as Supabase Edge Functions. */
const functions = {
  async invoke(name, payload = {}) {
    let { data, error } = await supabase.functions.invoke(String(name), { body: payload });

    // The function only refuses a caller with 401 when it received no valid
    // session, so refresh the access token once and repeat the call. Without
    // this, a tab holding a token the server no longer accepts kept showing the
    // account as signed in while every build answered "please sign in".
    if (error && isUnauthorized(error) && (await refreshSessionOnce())) {
      ({ data, error } = await supabase.functions.invoke(String(name), { body: payload }));
    }

    if (error) {
      let message = error.message || 'The request failed.';
      try {
        const body = await error.context?.json?.();
        if (body?.error) message = body.error;
      } catch {
        /* the response carried no readable error */
      }
      const failure = new Error(message);
      failure.status = Number(error.context?.status || 0);
      failure.data = data || { error: message };
      throw failure;
    }
    return { data };
  },
};

export const base44 = {
  entities,
  auth,
  integrations,
  app: {
    getPublicSettings: async () => ({ id: 'guest', public_settings: {} }),
  },
  functions,
};
