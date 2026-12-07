// Shared entry wrapper for every Edge Function.
//
// Supabase runs each function's `index.ts` directly, so the handler is wrapped
// here to add the CORS headers the browser needs (the app calls the functions
// straight from the SPA) and to turn thrown errors into JSON instead of a crash.

const CORS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-webhook-secret, x-app-id',
  'Access-Control-Allow-Methods': 'POST, GET, PUT, PATCH, DELETE, OPTIONS',
};

type Handler = (req: Request) => Promise<Response> | Response;

export function serve(handler: Handler) {
  Deno.serve(async (req: Request) => {
    if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
    try {
      const res = await handler(req);
      const headers = new Headers(res.headers);
      Object.entries(CORS).forEach(([key, value]) => headers.set(key, value));
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
    } catch (error) {
      // A handler that marked its error (a status and/or a machine-readable
      // code) keeps both, so the browser can tell an exhausted AI quota from a
      // transient failure instead of parsing a message.
      const failure = error as Error & { status?: number; code?: string };
      const status = Number(failure?.status);
      const headers = new Headers({ 'Content-Type': 'application/json', ...CORS });
      return new Response(
        JSON.stringify({
          error: failure?.message || 'The request failed.',
          ...(failure?.code ? { code: failure.code } : {}),
        }),
        {
          status: status >= 400 && status < 600 ? status : 500,
          headers,
        }
      );
    }
  });
}
