import { createClient } from '@supabase/supabase-js';
export { createSupabaseAdminClient } from '@/shared/lib/supabase';
import { getSupabasePublishableKey, getSupabaseUrl } from '@/shared/lib/supabase';

export function createPublicClient() {
  return createClient(getSupabaseUrl(), getSupabasePublishableKey(), {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
    global: {
      fetch: (input, init) =>
        fetch(input, {
          ...init,
          cache: 'no-store',
        }),
    },
  });
}
