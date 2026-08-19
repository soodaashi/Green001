import { createClient, SupabaseClient } from "@supabase/supabase-js";

export const PHOTO_BUCKET = "greentea-photos";

let client: SupabaseClient | null = null;

// Lazily created (and only throws when actually called, not at import time)
// so `next build` doesn't fail just because a route module gets loaded to
// introspect its exports without ever handling a request.
function getClient(): SupabaseClient {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_ANON_KEY;
    if (!url || !key) {
      throw new Error(
        "SUPABASE_URL / SUPABASE_ANON_KEY가 설정되지 않았습니다. .env.local 파일을 확인해주세요."
      );
    }
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}

// A Proxy so call sites can keep writing `supabase.from(...)` /
// `supabase.storage...` without every file having to call getClient() first.
export const supabase: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop, receiver) {
    return Reflect.get(getClient(), prop, receiver);
  },
});
