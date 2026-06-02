import { createClient } from "@supabase/supabase-js";
import { Database } from "@/types/supabase";

export function createSupabasePublicClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !publishableKey) {
    throw new Error("Missing Supabase public environment variables.");
  }

  return createClient<Database>(supabaseUrl, publishableKey, {
    auth: {
      persistSession: false,
    },
  });
}
