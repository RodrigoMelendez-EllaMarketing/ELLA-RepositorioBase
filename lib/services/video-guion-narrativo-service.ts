import { getSupabaseClient } from "@/lib/supabase/client"
import { N8nGuionNarrativoService } from "./n8n-guion-narrativo-service"

interface ClipData {
  personaje_principal: string
  movimientos_personaje: string
  escenario: string
  angulo_camara: string
  guion_personaje: string
}

interface GuionNarrativoData {
  cantidad_clips: number
  con_audio: boolean
  clips: ClipData[]
}

export class VideoGuionNarrativoService {
  static async createGuionNarrativoVideo(userId: string, title: string, data: GuionNarrativoData) {
    try {
      console.log("=== CREANDO VIDEO GUIÓN NARRATIVO ===")
      console.log("Usuario:", userId)
      console.log("Título:", title)
      console.log("Cantidad de clips:", data.cantidad_clips)
      console.log("Con audio:", data.con_audio)
      console.log("Clips:", data.clips.length)

      const supabase = getSupabaseClient()
      const videoId = crypto.randomUUID()

      // 1. Crear registro en tabla videos
      const { error: videoError } = await supabase.from("videos").insert({
        id: videoId,
        user_id: userId,
        title: title,
        type: "guion_narrativo",
        status: "pending",
        url: `/api/videos/${videoId}`,
      })

      if (videoError) {
        console.error("Error al crear video:", videoError)
        return { success: false, error: videoError.message }
      }

      console.log("✅ Video creado en tabla videos")

      // 2. Crear opciones específicas en video_guion_narrativo_options
      // Para mantener compatibilidad con la base de datos actual,
      // combinamos todos los clips en campos de texto separados por delimitadores
      const personajesPrincipales = data.clips.map((clip) => clip.personaje_principal).join(" | ")
      const movimientosPersonajes = data.clips.map((clip) => clip.movimientos_personaje || "").join(" | ")
      const escenarios = data.clips.map((clip) => clip.escenario || "").join(" | ")
      const angulosCamara = data.clips.map((clip) => clip.angulo_camara || "").join(" | ")
      const guionesPersonajes = data.clips.map((clip) => clip.guion_personaje).join(" | ")

      const { error: optionsError } = await supabase.from("video_guion_narrativo_options").insert({
        id: crypto.randomUUID(),
        video_id: videoId,
        personaje_principal: personajesPrincipales,
        movimientos_personaje: movimientosPersonajes,
        escenario: escenarios,
        angulo_camara: angulosCamara,
        cantidad_clips: data.cantidad_clips,
        guion_personaje: guionesPersonajes,
        con_audio: data.con_audio,
      })

      if (optionsError) {
        console.error("Error al crear opciones:", optionsError)
        // Rollback: eliminar el video creado
        await supabase.from("videos").delete().eq("id", videoId)
        return { success: false, error: optionsError.message }
      }

      console.log("✅ Opciones creadas en video_guion_narrativo_options")

      // 3. Enviar a n8n para procesamiento
      try {
        console.log("🔄 Intentando enviar a n8n...")
        const n8nResult = await N8nGuionNarrativoService.sendToN8n(videoId, userId, title, data)

        if (n8nResult.success) {
          console.log("✅ Enviado a n8n exitosamente")
        } else {
          console.warn("⚠️ Error al enviar a n8n (no crítico):", n8nResult.error)

          // Actualizar el estado del video para indicar que hubo un problema con n8n
          await supabase
            .from("videos")
            .update({
              status: "error",
              error_message: `N8N Error: ${n8nResult.error}`,
            })
            .eq("id", videoId)
        }
      } catch (n8nError) {
        console.warn("⚠️ Error en n8n (no crítico):", n8nError)

        // Actualizar el estado del video para indicar que hubo un problema con n8n
        await supabase
          .from("videos")
          .update({
            status: "error",
            error_message: `N8N Connection Error: ${n8nError instanceof Error ? n8nError.message : "Unknown error"}`,
          })
          .eq("id", videoId)
      }

      return {
        success: true,
        videoId,
        generatedVideo: {
          id: videoId,
          title: title,
          type: "guion_narrativo",
          status: "pending",
          url: `/api/videos/${videoId}`,
          createdAt: new Date().toISOString(),
        },
      }
    } catch (error) {
      console.error("Error inesperado:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado al crear video guión narrativo",
      }
    }
  }
}
