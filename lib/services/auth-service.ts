import { getSupabaseClient } from "@/lib/supabase/client"

// Tipo para el usuario
export type User = {
  id: string
  email: string | null
  username?: string
  avatarUrl?: string | null
  isVerified?: boolean
}

// Tipo para las credenciales de usuario
export type UserCredentials = {
  email: string
  password: string
  username?: string
}

export class AuthService {
  // Login usando Supabase Auth
  static async login(credentials: UserCredentials): Promise<User> {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password,
    })

    if (error || !data.user) {
      throw new Error(error?.message || "Error al iniciar sesión")
    }

    return {
      id: data.user.id,
      email: data.user.email,
      username: data.user.user_metadata?.username || "",
      avatarUrl: data.user.user_metadata?.avatar_url || null,
      isVerified: data.user.email_confirmed_at !== null,
    }
  }

  // Registro usando Supabase Auth
  static async register(credentials: UserCredentials): Promise<User> {
    const supabase = getSupabaseClient()
    const { data, error } = await supabase.auth.signUp({
      email: credentials.email,
      password: credentials.password,
      options: {
        data: {
          username: credentials.username, // Aquí se guarda el username en user_metadata
        },
      },
    })

    if (error || !data.user) {
      console.error("Supabase error:", error)
      throw new Error(error?.message || "Error al registrar usuario")
    }

    return {
      id: data.user.id,
      email: data.user.email,
      username: data.user.user_metadata?.username || "",
      avatarUrl: data.user.user_metadata?.avatar_url || null,
      isVerified: data.user.email_confirmed_at !== null,
    }
  }

  // Obtener usuario actual
  static async getCurrentUser(): Promise<User | null> {
    const supabase = getSupabaseClient()
    const { data } = await supabase.auth.getUser()
    if (!data.user) return null
    return {
      id: data.user.id,
      email: data.user.email,
      username: data.user.user_metadata?.username || "",
      avatarUrl: data.user.user_metadata?.avatar_url || null,
      isVerified: data.user.email_confirmed_at !== null,
    }
  }

  // Logout
  static async logout() {
    const supabase = getSupabaseClient()
    await supabase.auth.signOut()
  }
}

// Exportar una instancia como authService para compatibilidad
export const authService = AuthService

// Exportar como default también
export default AuthService
