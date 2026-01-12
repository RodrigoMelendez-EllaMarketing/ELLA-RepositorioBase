import { getSupabaseClient } from "@/lib/supabase/client"

export interface N8nDiagnosticLog {
  id: string
  stage: string
  data: any
  timestamp: string
  success: boolean
  error?: string
}

export class N8nDiagnosticService {
  /**
   * Registra un evento de diagnóstico para n8n
   */
  static async logDiagnostic(stage: string, data: any, success: boolean, error?: string): Promise<string> {
    try {
      console.log(`[N8N_DIAGNOSTIC] [${stage}] ${success ? "SUCCESS" : "ERROR"}`, error || "")

      const supabase = getSupabaseClient()
      const logId = crypto.randomUUID()

      // Almacenar el log en la base de datos
      const { error: dbError } = await supabase.from("n8n_diagnostic_logs").insert({
        id: logId,
        stage,
        data,
        timestamp: new Date().toISOString(),
        success,
        error: error || null,
      })

      if (dbError) {
        console.error("Error al almacenar log de diagnóstico:", dbError)
      }

      return logId
    } catch (error) {
      console.error("Error al registrar diagnóstico:", error)
      return crypto.randomUUID() // Devolver un ID aunque falle el registro
    }
  }

  /**
   * Verifica la conexión con n8n
   */
  static async checkN8nConnection(): Promise<{ success: boolean; message: string; details?: any }> {
    try {
      console.log("Verificando conexión con n8n...")

      const n8nUrl = process.env.N8N_WEBHOOK_URL || "https://proyectoaiella.app.n8n.cloud/webhook/Generar-prompt"

      // Registrar intento de conexión
      await this.logDiagnostic("check_connection", { url: n8nUrl }, true)

      // Configurar un timeout para la solicitud
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 segundos de timeout

      try {
        // Realizar una solicitud HEAD para verificar si el endpoint está disponible
        const response = await fetch(n8nUrl, {
          method: "HEAD",
          signal: controller.signal,
        })

        clearTimeout(timeoutId)

        if (response.ok) {
          await this.logDiagnostic("check_connection", { url: n8nUrl, status: response.status }, true)
          return {
            success: true,
            message: "Conexión exitosa con n8n",
            details: { status: response.status },
          }
        } else {
          const errorMessage = `Error al conectar con n8n: ${response.status} ${response.statusText}`
          await this.logDiagnostic("check_connection", { url: n8nUrl, status: response.status }, false, errorMessage)
          return {
            success: false,
            message: errorMessage,
            details: { status: response.status, statusText: response.statusText },
          }
        }
      } catch (error) {
        clearTimeout(timeoutId)
        const errorMessage = `Error de conexión con n8n: ${error.message}`
        await this.logDiagnostic("check_connection", { url: n8nUrl }, false, errorMessage)
        return {
          success: false,
          message: errorMessage,
          details: { error: error.message },
        }
      }
    } catch (error) {
      const errorMessage = `Error inesperado al verificar conexión con n8n: ${error.message}`
      await this.logDiagnostic("check_connection", {}, false, errorMessage)
      return {
        success: false,
        message: errorMessage,
      }
    }
  }

  /**
   * Obtiene los últimos logs de diagnóstico
   */
  static async getLatestLogs(limit = 10): Promise<N8nDiagnosticLog[]> {
    try {
      const supabase = getSupabaseClient()

      const { data, error } = await supabase
        .from("n8n_diagnostic_logs")
        .select("*")
        .order("timestamp", { ascending: false })
        .limit(limit)

      if (error) {
        console.error("Error al obtener logs de diagnóstico:", error)
        return []
      }

      return data as N8nDiagnosticLog[]
    } catch (error) {
      console.error("Error inesperado al obtener logs de diagnóstico:", error)
      return []
    }
  }
}
