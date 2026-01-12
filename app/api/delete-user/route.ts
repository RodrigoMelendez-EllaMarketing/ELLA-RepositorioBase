import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { getSupabaseClient } from "@/lib/supabase/client"
import { getServerSupabaseClient } from "@/lib/supabase/server-client"

export async function DELETE(request: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    const accessToken = request.headers.get("authorization")?.replace("Bearer ", "")

    if (!accessToken) {
      return new Response(JSON.stringify({ error: "Token de acceso faltante" }), { status: 401 })
    }

    const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: `Bearer ${accessToken}` } }
    })

    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      console.error("User auth error:", userError)
      return new Response(JSON.stringify({ error: "No autenticado" }), { status: 401 })
    }

    // Check if we have the service role key
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!serviceRoleKey) {
      console.error("Missing SUPABASE_SERVICE_ROLE_KEY")
      return new Response(
        JSON.stringify({
          error: "Configuración del servidor incompleta",
        }),
        { status: 500 },
      )
    }

    // Create admin client
    const adminSupabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    })

    // First, delete user from the users table
    const { error: deleteUserTableError } = await adminSupabase.from("users").delete().eq("id", user.id)

    if (deleteUserTableError) {
      console.error("Error deleting user from users table:", deleteUserTableError)
      // Continue with auth deletion even if users table deletion fails
      console.warn("Continuing with auth deletion despite users table error")
    }

    // Delete user from auth
    const { error: deleteAuthError } = await adminSupabase.auth.admin.deleteUser(user.id)

    if (deleteAuthError) {
      console.error("Error deleting user from auth:", deleteAuthError)
      return new Response(
        JSON.stringify({
          error: `Error al eliminar usuario de auth: ${deleteAuthError.message}`,
        }),
        { status: 500 },
      )
    }

    // Sign out the user
    await supabase.auth.signOut()

    return new Response(
      JSON.stringify({
        success: true,
        message: "Usuario eliminado exitosamente de auth y base de datos",
      }),
      { status: 200 },
    )
  } catch (error: any) {
    console.error("Unexpected error in delete-user:", error)
    return new Response(
      JSON.stringify({
        error: `Error inesperado: ${error?.message || String(error)}`,
      }),
      { status: 500 },
    )
  }
}
