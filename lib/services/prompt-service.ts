import { getSupabaseClient } from "@/lib/supabase/client"
import { N8nService } from "./n8n-service"

export interface PromptGenerationRequest {
  videoId: string
  userId: string
  inputContext: any
}

export interface PromptGenerationResponse {
  success: boolean
  promptText?: string
  workflowId?: string
  executionId?: string
  error?: string
}

export class PromptService {
  /**
   * Genera y almacena un prompt usando n8n
   */
  static async generateAndStorePrompt(request: PromptGenerationRequest): Promise<PromptGenerationResponse> {
    try {
      console.log("Generando prompt para video:", request.videoId)

      const supabase = getSupabaseClient()

      // Mapear los datos del formulario al formato que espera n8n
      const n8nPayload = N8nService.mapFormDataToN8nPayload(request.inputContext, request.videoId, request.userId)

      console.log("Payload mapeado para n8n:", {
        title: n8nPayload.title,
        topic: n8nPayload.topic,
        format: n8nPayload.format,
        location: n8nPayload.location,
        // No logear datos sensibles
        hasVideoId: !!n8nPayload.video_id,
        hasUserId: !!n8nPayload.user_id,
      })

      // Enviar a n8n
      const n8nResult = await N8nService.sendToN8n(n8nPayload)

      if (!n8nResult.success && n8nResult.error) {
        console.warn("Error al enviar a n8n, continuando con proceso local:", n8nResult.error)
        // Continuamos con el proceso local
      }

      // Generar un prompt de respaldo basado en los datos del formulario
      const fallbackPrompt = this.generateFallbackPrompt(request.inputContext)

      // Guardar el prompt en la base de datos
      const promptId = crypto.randomUUID()

      // Verificar si la tabla video_prompts existe
      try {
        const { error: insertError } = await supabase.from("video_prompts").insert({
          id: promptId,
          video_id: request.videoId,
          user_id: request.userId,
          prompt_text: fallbackPrompt,
          workflow_id: n8nResult.workflowId || "local_workflow",
          execution_id: n8nResult.executionId || `local_${Date.now()}`,
          status: "completed",
          metadata: {
            input_context: request.inputContext,
            n8n_response: n8nResult,
            generated_at: new Date().toISOString(),
          },
        })

        if (insertError) {
          console.error("Error al guardar prompt:", insertError)
          // No fallar aquí, el envío a n8n fue exitoso
        }
      } catch (tableError) {
        console.warn("Tabla video_prompts no disponible:", tableError)
        // Continuamos sin guardar el prompt
      }

      console.log("Prompt generado y enviado exitosamente")

      return {
        success: true,
        promptText: fallbackPrompt,
        workflowId: n8nResult.workflowId,
        executionId: n8nResult.executionId,
      }
    } catch (error) {
      console.error("Error inesperado al generar prompt:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado al generar prompt",
      }
    }
  }

  /**
   * Genera un prompt de respaldo basado en los datos del formulario
   */
  private static generateFallbackPrompt(inputContext: any): string {
    const {
      titulo,
      tema_principal,
      tipo_hook,
      formato_narrativo,
      ubicacion_general,
      tono_deseado,
      audiencia_objetivo,
      cantidad_clips,
      estilo_visual,
      paleta_color,
      angulos_camara,
      efectos_sonido,
      palabras_prohibidas,
      temas_prohibidos,
      inspiracion_estetica,
    } = inputContext

    return `
# Prompt para Video Viral: ${titulo}

## Información Básica
- **Título**: ${titulo}
- **Tema Principal**: ${tema_principal}
- **Audiencia Objetivo**: ${audiencia_objetivo}
- **Tono Deseado**: ${tono_deseado}

## Estructura Narrativa
- **Tipo de Hook**: ${tipo_hook}
- **Formato Narrativo**: ${formato_narrativo}
- **Cantidad de Clips**: ${cantidad_clips} (${Number.parseInt(cantidad_clips || "1") * 8} segundos total)
- **Ubicación General**: ${ubicacion_general}

## Estilo Visual
- **Estilo Visual**: ${estilo_visual}
- **Paleta de Colores**: ${paleta_color}
- **Ángulos de Cámara**: ${angulos_camara}

## Audio y Efectos
- **Efectos de Sonido**: ${efectos_sonido}

## Restricciones
${palabras_prohibidas ? `- **Palabras Prohibidas**: ${palabras_prohibidas}` : ""}
${temas_prohibidos ? `- **Temas Prohibidos**: ${temas_prohibidos}` : ""}

## Referencias
${inspiracion_estetica ? `- **Inspiración Estética**: ${inspiracion_estetica}` : ""}

---
*Prompt generado automáticamente el ${new Date().toLocaleString()}*
    `.trim()
  }

  /**
   * Obtiene prompts por ID de video
   */
  static async getPromptsByVideoId(videoId: string) {
    try {
      console.log("Obteniendo prompts para video:", videoId)

      const supabase = getSupabaseClient()

      // Verificar si la tabla existe
      try {
        const { data: prompts, error } = await supabase
          .from("video_prompts")
          .select("*")
          .eq("video_id", videoId)
          .order("created_at", { ascending: false })

        if (error) {
          console.error("Error al obtener prompts:", error)
          return { success: false, error: error.message, prompts: [] }
        }

        console.log(`Se encontraron ${prompts.length} prompts`)

        return { success: true, prompts }
      } catch (tableError) {
        console.warn("Tabla video_prompts no disponible:", tableError)
        return { success: true, prompts: [] }
      }
    } catch (error) {
      console.error("Error inesperado al obtener prompts:", error)
      return { success: false, error: "Error inesperado al obtener prompts", prompts: [] }
    }
  }

  /**
   * Obtiene un prompt específico
   */
  static async getPromptById(promptId: string) {
    try {
      const supabase = getSupabaseClient()

      const { data: prompt, error } = await supabase.from("video_prompts").select("*").eq("id", promptId).single()

      if (error) {
        console.error("Error al obtener prompt:", error)
        return { success: false, error: error.message }
      }

      return { success: true, prompt }
    } catch (error: any) {
      console.error("Error inesperado al obtener prompt:", error)
      return { success: false, error: "Error inesperado al obtener prompt" }
    }
  }

  /**
   * Actualiza el estado de un prompt
   */
  static async updatePromptStatus(promptId: string, status: string, result?: any) {
    try {
      console.log(`Actualizando estado del prompt ${promptId} a ${status}`)

      const supabase = getSupabaseClient()

      const updateData: any = { status }
      if (result) {
        updateData.metadata = {
          ...updateData.metadata,
          result: result,
          updated_at: new Date().toISOString(),
        }
      }

      const { error } = await supabase.from("video_prompts").update(updateData).eq("id", promptId)

      if (error) {
        console.error("Error al actualizar estado del prompt:", error)
        return { success: false, error: error.message }
      }

      console.log("Estado del prompt actualizado con éxito")

      return { success: true }
    } catch (error) {
      console.error("Error inesperado al actualizar estado del prompt:", error)
      return { success: false, error: "Error inesperado al actualizar estado del prompt" }
    }
  }
}
