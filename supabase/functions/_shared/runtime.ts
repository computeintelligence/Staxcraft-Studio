
export const secrets = {
  get(name: string) {
    try { return Deno.env.get(name) || ''; } catch { return ''; }
  },
};
