import { createClient } from "@supabase/supabase-js"
import type { Database } from "./database.types"

// Crear un cliente de Supabase para el lado del servidor
export const createServerSupabaseClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  // If environment variables are not defined, return a mock client
  if (!supabaseUrl || !supabaseServiceKey) {
    console.warn("Variables de entorno de Supabase no definidas para el servidor. Usando funcionalidad simulada.")

    // Create a mock client with basic functionality
    const mockClient = {
      from: (table: string) => ({
        select: () => ({
          eq: () => ({
            maybeSingle: async () => ({
              data: null,
              error: null,
            }),
            single: async () => ({
              data: null,
              error: null,
            }),
          }),
          single: async () => ({
            data: null,
            error: null,
          }),
          maybeSingle: async () => ({
            data: null,
            error: null,
          }),
        }),
        insert: async () => ({ data: { id: "mock-id" }, error: null }),
        update: async () => ({ data: { id: "mock-id" }, error: null }),
        delete: async () => ({ data: { id: "mock-id" }, error: null }),
      }),
      storage: {
        from: (bucket: string) => ({
          upload: async () => ({ data: { path: "mock-path" }, error: null }),
          getPublicUrl: () => ({ data: { publicUrl: "https://mock-url.com/image.jpg" } }),
        }),
      },
      auth: {
        admin: {
          getUserById: async () => ({ data: { user: null }, error: null }),
        },
      },
    }

    // @ts-ignore - This is a mock client
    return mockClient
  }

  return createClient<Database>(supabaseUrl, supabaseServiceKey)
}

// Add this export at the end of the file
export { createClient } from "@supabase/supabase-js"
