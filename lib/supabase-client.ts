import { createClient } from "@supabase/supabase-js"
import type { Database } from "./supabase/database.types"

// Create a Supabase client for client-side operations
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

let supabaseClient: ReturnType<typeof createClient<Database>>

function createSupabaseClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.warn("Supabase environment variables not defined, using mock client")
    // Return a mock client for development
    return createMockClient()
  }

  return createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  })
}

// Mock client for development without Supabase
function createMockClient() {
  const mockUsers = [
    {
      id: "mock-user-1",
      username: "demo",
      password: "demo123",
      email: "demo@example.com",
      avatar_url: null,
      created_at: new Date().toISOString(),
    },
  ]

  return {
    from: (table: string) => {
      if (table === "users") {
        return {
          select: (columns?: string) => ({
            eq: (column: string, value: any) => ({
              maybeSingle: async () => {
                const user = mockUsers.find((u) => u[column as keyof typeof u] === value)
                return { data: user || null, error: null }
              },
            }),
          }),
          insert: async (data: any) => {
            mockUsers.push(data)
            return { error: null }
          },
        }
      }
      return {
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({ data: null, error: null }),
          }),
        }),
        insert: async () => ({ error: null }),
      }
    },
    auth: {
      signUp: async () => ({ data: { user: mockUsers[0] }, error: null }),
      signIn: async () => ({ data: { user: mockUsers[0] }, error: null }),
      signOut: async () => ({ error: null }),
    },
  } as any
}

// Initialize the client
if (!supabaseClient) {
  supabaseClient = createSupabaseClient()
}

// Named export for compatibility
export const supabase = supabaseClient

// Default export
export default supabaseClient
