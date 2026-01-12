import { createClient } from "@supabase/supabase-js"

// Crear un cliente de Supabase para el lado del cliente
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export function getSupabaseClient() {
  return supabase
}

// Cliente simulado para desarrollo local sin Supabase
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

  // Crear un objeto que simule las operaciones básicas de Supabase
  return {
    from: (table: string) => {
      if (table === "users") {
        return {
          select: (columns: string) => ({
            eq: (column: string, value: any) => ({
              maybeSingle: async () => {
                const user = mockUsers.find((u) => u[column as keyof typeof u] === value)
                return { data: user || null, error: null }
              },
            }),
          }),
          insert: async (data: any) => {
            // Simular inserción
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
      signInWithPassword: async () => ({ data: { user: mockUsers[0] }, error: null }),
      signOut: async () => ({ error: null }),
      getUser: async () => ({ data: { user: mockUsers[0] }, error: null }),
    },
  }
}

// Export createClient for compatibility
export { createClient }
