export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export type HeadersLike = Headers | Record<string, string | string[] | undefined | null>;

export interface AppConfig {
  appId: string;
  /** Base URL of the runtime gateway, e.g. https://x.supabase.co/functions/v1/runtime */
  apiBaseUrl: string;
  /** Incoming request headers during SSR; used to forward the end user's auth cookie/header. */
  serverHeaders?: HeadersLike;
  /** Override fetch (tests, custom runtimes). */
  fetch?: typeof fetch;
}

export type EntityRecord<T = Record<string, unknown>> = T & {
  id: string;
  owner_user_id: string | null;
  created_at: string;
  updated_at: string;
};

export type Filters = Record<string, unknown>;

export interface ListOptions {
  /** Field name; prefix with "-" for descending. Defaults to "-created_at". */
  sort?: string;
  limit?: number;
  offset?: number;
}

export interface AppUser {
  id: string;
  email: string;
  role: string;
  profile: Record<string, JsonValue>;
  created_at: string;
}

export interface AuthResult {
  user: AppUser;
  token: string;
}

export interface UploadResult {
  url: string;
  path: string;
}

export interface CompleteInput {
  prompt: string;
  systemPrompt?: string;
  jsonSchema?: Record<string, unknown>;
}

export interface CompleteResult<T = unknown> {
  text: string;
  json?: T;
}
