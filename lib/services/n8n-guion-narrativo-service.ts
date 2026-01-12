import { N8nDiagnosticService } from "./n8n-diagnostic-service"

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

export class N8nGuionNarrativoService {
  /**
   * Mapea los datos del formulario de guión narrativo al formato esperado por n8n
   */
  static mapFormDataToN8nPayload(formData: GuionNarrativoData, videoId: string, userId: string, title: string) {
    console.log("🎬 Mapeando datos del formulario de guión narrativo para n8n:", formData)

    const payload = {
      // Información del video
      video_id: videoId,
      user_id: userId,
      title: title,

      // ID del asistente específico para videos de guión narrativo
      ID_Assistant: "asst_6ZpJ1F0IVfs7RD83RhGHwiqk",

      // Datos generales
      cantidad_clips: formData.cantidad_clips,
      con_audio: formData.con_audio,

      // Datos específicos por clip
      clips: formData.clips.map((clip, index) => ({
        clip_number: index + 1,
        personaje_principal: clip.personaje_principal,
        movimientos_personaje: clip.movimientos_personaje || null,
        escenario: clip.escenario || null,
        angulo_camara: clip.angulo_camara || null,
        guion_personaje: clip.guion_personaje,
      })),

      // Para compatibilidad con versiones anteriores, también enviamos los datos concatenados
      personajes_principales_concatenados: formData.clips.map((clip) => clip.personaje_principal).join(" | "),
      movimientos_concatenados: formData.clips.map((clip) => clip.movimientos_personaje || "").join(" | "),
      escenarios_concatenados: formData.clips.map((clip) => clip.escenario || "").join(" | "),
      angulos_camara_concatenados: formData.clips.map((clip) => clip.angulo_camara || "").join(" | "),
      guiones_concatenados: formData.clips.map((clip) => clip.guion_personaje).join(" | "),

      // Metadatos adicionales
      timestamp: new Date().toISOString(),
      source: "tiktok_viral_generator_guion_narrativo",
      type: "guion_narrativo",
      completion_webhook_url: `${process.env.NEXT_PUBLIC_APP_URL || "https://tiktokviralgenerator.vercel.app"}/api/n8n/guion-narrativo-completed`,
    }

    console.log("✅ Payload de guión narrativo mapeado para n8n:", {
      video_id: payload.video_id,
      cantidad_clips: payload.cantidad_clips,
      clips_count: payload.clips.length,
      ID_Assistant: payload.ID_Assistant,
    })
    return payload
  }

  /**
   * Envía los datos de guión narrativo a n8n a través del servidor
   */
  static async sendToN8n(videoId: string, userId: string, title: string, data: GuionNarrativoData) {
    try {
      console.log("🚀 Enviando datos de guión narrativo a n8n...")

      const payload = this.mapFormDataToN8nPayload(data, videoId, userId, title)

      // Llamar al endpoint del servidor que maneja la comunicación con n8n
      const response = await fetch("/api/n8n/send-guion-narrativo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      console.log("📊 Respuesta del servidor para guión narrativo - Status:", response.status)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Unknown error" }))
        console.error("❌ Error en la respuesta del servidor para guión narrativo:", errorData)

        return {
          success: false,
          error: errorData.error || `HTTP ${response.status}: ${response.statusText}`,
          details: errorData.details || null,
        }
      }

      const responseData = await response.json()
      console.log("✅ Respuesta exitosa del servidor para guión narrativo")

      return {
        success: true,
        data: responseData,
      }
    } catch (error) {
      console.error("💥 Error al enviar guión narrativo:", error)

      // Registrar el error para diagnóstico
      N8nDiagnosticService.logError("sendGuionNarrativoToN8n", error, {
        videoId,
        userId,
        title,
        clips_count: data.clips.length,
      })

      return {
        success: false,
        error: error instanceof Error ? error.message : "Error desconocido",
        data: null,
      }
    }
  }

  /**
   * Verifica el estado de la conexión con n8n para guión narrativo
   */
  static async checkConnection() {
    try {
      const response = await fetch("/api/n8n/check-guion-connection", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      })

      const result = await response.json()
      return result
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error desconocido",
      }
    }
  }
}
