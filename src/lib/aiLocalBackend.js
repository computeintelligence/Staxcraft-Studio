/**
 * The local backend that full-stack apps built in the studio run against.
 *
 * The preview is a sandboxed document with no server, so `window.db` gives the
 * generated app a Supabase-compatible client (from / select / insert / update /
 * delete / auth) backed by the preview's persistent store. The generated code
 * is written against this API, so moving it to production means swapping
 * `window.db` for `createClient(url, anonKey)` — the calls stay the same.
 *
 * The same source ships inside the export bundle as `backend/local-backend.js`,
 * which keeps the downloaded project runnable before it is wired to Supabase.
 *
 * The function below is serialised with `toString()`, so it must stay
 * self-contained: no imports, no module-level references.
 */

export function localBackend(options) {
  /** @type {any} */
  var win = window;
  if (win.db && win.db.__local) return;
  var config = options || {};
  var known = Array.isArray(config.tables) ? config.tables : [];

  var notify = function (message, extra) {
    try {
      parent.postMessage(
        Object.assign(
          { source: 'ai-preview', kind: 'error', origin: 'backend', message: String(message).slice(0, 800) },
          extra || {}
        ),
        '*'
      );
    } catch (e) {
      /* no parent (exported app) */
    }
  };

  var store = function (key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  };
  var save = function (key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* storage full or blocked */
    }
  };

  // Supabase returns promises from auth calls, so generated code may use
  // `await` or `.then(...)`. Answer with a real promise either way.
  var promised = function (value) {
    return Promise.resolve(value);
  };

  var uid = function () {
    var hex = '0123456789abcdef';
    var out = '';
    for (var i = 0; i < 32; i += 1) out += hex[Math.floor(Math.random() * 16)];
    return (
      out.slice(0, 8) + '-' + out.slice(8, 12) + '-4' + out.slice(13, 16) + '-a' + out.slice(17, 20) + '-' + out.slice(20)
    );
  };

  var tableKey = function (name) {
    return 'ai-db:' + name;
  };
  var readRows = function (name) {
    var value = store(tableKey(name), []);
    return Array.isArray(value) ? value : [];
  };

  // A fresh preview seeds each table once from the generated schema, so the
  // app's lists, totals and empty-vs-filled states show real rows immediately.
  // The marker keeps the seed one-time: deleting a row must stay deleted.
  var seed = config.seed && typeof config.seed === 'object' ? config.seed : {};
  var ensureSeed = function (name) {
    var rows = seed[name];
    if (!Array.isArray(rows) || !rows.length) return;
    var marker = 'ai-db:seeded:' + name;
    if (store(marker, false)) return;
    save(marker, true);
    if (readRows(name).length) return;
    var stamp = new Date().toISOString();
    save(
      tableKey(name),
      rows.map(function (row) {
        return Object.assign({ id: uid(), created_at: stamp, updated_at: stamp }, row);
      })
    );
  };

  var likeMatch = function (value, pattern, ci) {
    var v = String(value === null || value === undefined ? '' : value);
    var p = String(pattern === null || pattern === undefined ? '' : pattern);
    if (ci) {
      v = v.toLowerCase();
      p = p.toLowerCase();
    }
    var parts = p.split('%');
    if (parts.length === 1) return v === p;
    if (v.slice(0, parts[0].length) !== parts[0]) return false;
    var index = parts[0].length;
    for (var i = 1; i < parts.length - 1; i += 1) {
      var found = v.indexOf(parts[i], index);
      if (found < 0) return false;
      index = found + parts[i].length;
    }
    var last = parts[parts.length - 1];
    if (!last) return true;
    return v.length >= index + last.length && v.slice(v.length - last.length) === last;
  };

  var matches = function (row, filters) {
    for (var i = 0; i < filters.length; i += 1) {
      var filter = filters[i];
      var value = row[filter.column];
      var target = filter.value;
      switch (filter.op) {
        case 'eq':
          if (value !== target) return false;
          break;
        case 'neq':
          if (value === target) return false;
          break;
        case 'gt':
          if (!(value > target)) return false;
          break;
        case 'gte':
          if (!(value >= target)) return false;
          break;
        case 'lt':
          if (!(value < target)) return false;
          break;
        case 'lte':
          if (!(value <= target)) return false;
          break;
        case 'like':
          if (!likeMatch(value, target, false)) return false;
          break;
        case 'ilike':
          if (!likeMatch(value, target, true)) return false;
          break;
        case 'in':
          if (!Array.isArray(target) || target.indexOf(value) < 0) return false;
          break;
        case 'is':
          if (target === null ? !(value === null || value === undefined) : value !== target) return false;
          break;
        default:
          break;
      }
    }
    return true;
  };

  var project = function (row) {
    var copy = {};
    Object.keys(row).forEach(function (key) {
      copy[key] = row[key];
    });
    return copy;
  };

  var failure = function (message, code) {
    notify(message, { code: code || '' });
    return { data: null, error: { message: message, code: code || 'LOCAL_BACKEND' } };
  };

  var builder = function (name) {
    var state = {
      filters: [],
      order: null,
      limit: null,
      range: null,
      mode: 'select',
      payload: null,
      /** @type {any} */
      single: false,
    };

    var run = function () {
      if (known.length && known.indexOf(name) < 0) {
        return failure(
          'Table "' + name + '" is not defined in schema.sql (tables: ' + known.join(', ') + '). Use the same table name in the query and the schema.',
          '42P01'
        );
      }

      ensureSeed(name);
      var list = readRows(name);
      var stamp = new Date().toISOString();
      var result;

      if (state.mode === 'insert' || state.mode === 'upsert') {
        var incoming = Array.isArray(state.payload) ? state.payload : [state.payload || {}];
        var created = incoming.map(function (row) {
          return Object.assign({ id: uid(), created_at: stamp, updated_at: stamp }, row);
        });
        if (state.mode === 'upsert') {
          var replaced = list.slice();
          created.forEach(function (row) {
            var index = -1;
            for (var i = 0; i < replaced.length; i += 1) {
              if (replaced[i].id === row.id) {
                index = i;
                break;
              }
            }
            if (index >= 0) replaced[index] = Object.assign({}, replaced[index], row);
            else replaced.push(row);
          });
          save(tableKey(name), replaced);
        } else {
          save(tableKey(name), list.concat(created));
        }
        result = created;
      } else if (state.mode === 'update') {
        var changed = [];
        list = list.map(function (row) {
          if (!matches(row, state.filters)) return row;
          var next = Object.assign({}, row, state.payload || {}, { updated_at: stamp });
          changed.push(next);
          return next;
        });
        save(tableKey(name), list);
        result = changed;
      } else if (state.mode === 'delete') {
        var removed = [];
        list = list.filter(function (row) {
          if (!matches(row, state.filters)) return true;
          removed.push(row);
          return false;
        });
        save(tableKey(name), list);
        result = removed;
      } else {
        result = list.filter(function (row) {
          return matches(row, state.filters);
        });
      }

      if (state.mode === 'select') {
        if (state.order) {
          var column = state.order.column;
          var direction = state.order.ascending ? 1 : -1;
          result = result.slice().sort(function (a, b) {
            var x = a[column];
            var y = b[column];
            if (x === y) return 0;
            if (x === null || x === undefined) return 1;
            if (y === null || y === undefined) return -1;
            return x > y ? direction : -direction;
          });
        }
        if (state.range) result = result.slice(state.range[0], state.range[1] + 1);
        else if (state.limit !== null) result = result.slice(0, state.limit);
      }

      result = result.map(project);

      if (state.single) {
        if (result.length) return { data: result[0], error: null };
        if (state.single === 'maybe') return { data: null, error: null };
        return {
          data: null,
          error: { message: 'No row found in "' + name + '". Check the filter or create the record first.', code: 'PGRST116' },
        };
      }
      return { data: result, error: null };
    };

    var filter = function (op) {
      return function (column, value) {
        state.filters.push({ op: op, column: String(column), value: value });
        return api;
      };
    };

    var api = {
      select: function () {
        return api;
      },
      insert: function (values) {
        state.mode = 'insert';
        state.payload = values;
        return api;
      },
      upsert: function (values) {
        state.mode = 'upsert';
        state.payload = values;
        return api;
      },
      update: function (values) {
        state.mode = 'update';
        state.payload = values;
        return api;
      },
      delete: function () {
        state.mode = 'delete';
        return api;
      },
      eq: filter('eq'),
      neq: filter('neq'),
      gt: filter('gt'),
      gte: filter('gte'),
      lt: filter('lt'),
      lte: filter('lte'),
      like: filter('like'),
      ilike: filter('ilike'),
      in: filter('in'),
      is: filter('is'),
      order: function (column, orderOptions) {
        state.order = { column: String(column), ascending: !orderOptions || orderOptions.ascending !== false };
        return api;
      },
      limit: function (count) {
        state.limit = Number(count) || 0;
        return api;
      },
      range: function (from, to) {
        state.range = [Number(from) || 0, Number(to) || 0];
        return api;
      },
      single: function () {
        state.single = true;
        return api;
      },
      maybeSingle: function () {
        state.single = 'maybe';
        return api;
      },
      then: function (resolve, reject) {
        return Promise.resolve(run()).then(resolve, reject);
      },
      catch: function (handler) {
        return Promise.resolve(run()).catch(handler);
      },
    };
    return api;
  };

  var hash = function (value) {
    var text = 'b44:' + String(value);
    var h = 5381;
    for (var i = 0; i < text.length; i += 1) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
    return 'h' + (h >>> 0).toString(16);
  };

  var listeners = [];
  var SIGNED_OUT = 'ai-auth:signed-out';
  var DEMO_USER = { id: 'demo-user', email: 'demo@studio.local', created_at: '2024-01-01T00:00:00.000Z' };
  var readUsers = function () {
    var value = store('ai-auth:users', []);
    return Array.isArray(value) ? value : [];
  };
  var readSession = function () {
    var current = store('ai-auth:session', null);
    if (current) return current;
    // The preview is a single-user sandbox, so it starts signed in as a local
    // demo user: a full-stack app is usable on first load instead of blocking
    // on a sign-up form. Signing out is remembered, so the auth screen still
    // appears when the user asks for it.
    if (store(SIGNED_OUT, false)) return null;
    var demo = sessionFor(DEMO_USER);
    writeSession(demo);
    return demo;
  };
  var writeSession = function (value) {
    save('ai-auth:session', value);
  };
  var emit = function (event) {
    var current = readSession();
    listeners.slice().forEach(function (handler) {
      try {
        handler(event, current);
      } catch (e) {
        /* a listener threw; the app's own handler reports it */
      }
    });
  };
  var sessionFor = function (user) {
    return {
      access_token: 'local-' + uid(),
      token_type: 'bearer',
      user: { id: user.id, email: user.email, created_at: user.created_at },
    };
  };

  var auth = {
    signUp: function (credentials) {
      var email = String((credentials && credentials.email) || '').trim().toLowerCase();
      var password = String((credentials && credentials.password) || '');
      if (!email || !password) {
        return { data: { user: null, session: null }, error: { message: 'An email and a password are required.' } };
      }
      if (password.length < 6) {
        return { data: { user: null, session: null }, error: { message: 'Password should be at least 6 characters.' } };
      }
      var users = readUsers();
      var exists = users.some(function (user) {
        return user.email === email;
      });
      if (exists) {
        return { data: { user: null, session: null }, error: { message: 'User already registered' } };
      }
      var user = { id: uid(), email: email, password: hash(password), created_at: new Date().toISOString() };
      users.push(user);
      save('ai-auth:users', users);
      var session = sessionFor(user);
      save(SIGNED_OUT, false);
      writeSession(session);
      emit('SIGNED_IN');
      return { data: { user: session.user, session: session }, error: null };
    },
    signInWithPassword: function (credentials) {
      var email = String((credentials && credentials.email) || '').trim().toLowerCase();
      var password = String((credentials && credentials.password) || '');
      var match = readUsers().filter(function (user) {
        return user.email === email && user.password === hash(password);
      })[0];
      if (!match) {
        return { data: { user: null, session: null }, error: { message: 'Invalid login credentials' } };
      }
      var session = sessionFor(match);
      save(SIGNED_OUT, false);
      writeSession(session);
      emit('SIGNED_IN');
      return { data: { user: session.user, session: session }, error: null };
    },
    signOut: function () {
      save(SIGNED_OUT, true);
      writeSession(null);
      emit('SIGNED_OUT');
      return { error: null };
    },
    getSession: function () {
      return { data: { session: readSession() }, error: null };
    },
    getUser: function () {
      var session = readSession();
      return { data: { user: session ? session.user : null }, error: null };
    },
    onAuthStateChange: function (handler) {
      listeners.push(handler);
      return {
        data: {
          subscription: {
            unsubscribe: function () {
              var index = listeners.indexOf(handler);
              if (index >= 0) listeners.splice(index, 1);
            },
          },
        },
      };
    },
  };

  var serverOnly = function (name) {
    return Promise.resolve({
      data: null,
      error: {
        message:
          'api/' +
          String(name) +
          '.ts runs on the server, so the preview cannot execute it. Show a clear message here and deploy the function to use it live.',
        code: 'PREVIEW_ONLY',
        name: String(name),
      },
    });
  };

  // Auth answers with promises, exactly like the Supabase client the generated
  // app is written against (a plain object breaks `getSession().then(...)`).
  var authApi = {};
  Object.keys(auth).forEach(function (key) {
    var value = auth[key];
    authApi[key] = typeof value === 'function' && key !== 'onAuthStateChange'
      ? function () {
          var result = value.apply(null, arguments);
          return result && typeof result.then === 'function' ? result : promised(result);
        }
      : value;
  });

  win.db = {
    __local: true,
    from: function (name) {
      return builder(String(name));
    },
    auth: authApi,
    functions: { invoke: serverOnly },
    rpc: serverOnly,
    storage: {
      from: function () {
        return {
          upload: serverOnly('storage'),
          getPublicUrl: function (path) {
            return { data: { publicUrl: '' } };
          },
        };
      },
    },
  };
}

/** The shim as a script body, ready to inline in the preview or export as a file. */
export function localBackendSource(tables = [], seed = {}) {
  return `/* Base44 Studio local backend — the preview's data layer.\n   Production: run supabase/schema.sql, deploy the functions, then replace\n   window.db with createClient(SUPABASE_URL, SUPABASE_ANON_KEY). */\n(${localBackend.toString()})(${JSON.stringify({ tables, seed })});\n`;
}
