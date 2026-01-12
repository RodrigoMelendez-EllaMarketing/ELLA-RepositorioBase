import { createServerComponentClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"
import type { Database } from "@/lib/supabase/database.types"

export function getServerSupabaseClient() {
  return createServerComponentClient<Database>({ cookies })
}
