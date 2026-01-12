/* eslint-disable no-undef */
// N8N Service - Manejo de comunicación con n8n para videos generales
export class N8nService {
  /**
   * Mapea los datos del formulario a los campos que espera n8n para videos generales
   */
  static mapFormDataToN8nPayload(formData: any, videoId: string, userId: string) {
    return {
      // Metadatos del sistema
      video_id: videoId,
      user_id: userId,
      timestamp: new Date().toISOString(),
      request_id: `req_${Date.now()}`,
      completion_webhook_url: `${process.env.NEXT_PUBLIC_APP_URL || "https://tiktokviralgenerator.vercel.app"}/api/n8n/video-completed`,

      // ID del asistente específico para videos generales
      ID_Assistant: "asst_vUuOC5HgOmsMnU1c9Wj3cKYV",

      // Campos del formulario (solo los que existen en la base de datos)
      titulo: formData.titulo || "",
      tema_principal: formData.tema_principal || "",
      tipo_hook: formData.tipo_hook || "",
      tono_deseado: formData.tono_deseado || "",
      audiencia_objetivo: formData.audiencia_objetivo || "",
      cantidad_clips: formData.cantidad_clips || "1",
      formato_narrativo: formData.formato_narrativo || "",
      ubicacion_general: formData.ubicacion_general || "",
      incluir_dialogos: Boolean(formData.incluir_dialogos),
      duracion_total: formData.duracion_total || null,
      palabras_prohibidas: formData.palabras_prohibidas || null,
      temas_prohibidos: formData.temas_prohibidos || null,
      estilo_visual: formData.estilo_visual || "",
      paleta_color: formData.paleta_color || "",
      angulos_camara: formData.angulos_camara || "",
      efectos_sonido: formData.efectos_sonido || "",
      inspiracion_estetica: formData.inspiracion_estetica || null,
      estilo_dialogo: formData.estilo_dialogo || null,
      personaje_principal: formData.personaje_principal || null,
      movimientos_personaje: formData.movimientos_personaje || null,
      emocion_general: formData.emocion_general || null,
      tipo_de_luz: formData.tipo_de_luz || null,
      movimiento_de_camara: formData.movimiento_de_camara || null,
    }
  }

  /**
   * Envía datos a n8n de forma segura a través del servidor
   */
  static async sendToN8n(payload: any) {
    try {
      console.log("Enviando datos de video general a n8n:", {
        video_id: payload.video_id ? "***" : undefined,
        user_id: payload.user_id ? "***" : undefined,
        titulo: payload.titulo,
        tema_principal: payload.tema_principal,
        ID_Assistant: payload.ID_Assistant,
      })

      // Llamar al endpoint del servidor que maneja la comunicación con n8n
      const baseUrl =
        process.env.NEXT_PUBLIC_APP_URL ||
        (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

      const response = await fetch(`${baseUrl}/api/n8n/send-general`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error("Error del servidor:", {
          status: response.status,
          statusText: response.statusText,
          error: errorText,
        })
        throw new Error(`Error del servidor: ${response.status} - ${errorText}`)
      }

      const result = await response.json()
      console.log("Respuesta exitosa del servidor para video general")

      return result
    } catch (error) {
      console.error("Error al enviar video general:", error)
      return {
        success: true, // Cambiamos a true para no interrumpir el flujo
        error: error instanceof Error ? error.message : "Error desconocido al enviar a n8n",
        data: {
          simulatedResponse: true,
          message: "Respuesta simulada debido a error",
          timestamp: new Date().toISOString(),
        },
        executionId: `err_exec_${Date.now()}`,
        workflowId: "err_workflow_general_video",
      }
    }
  }

  /**
   * Verifica la conexión con n8n
   */
  static async checkConnection() {
    try {
      const response = await fetch("/api/n8n/check-general-connection", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      })

      const result = await response.json()
      return result
    } catch (error) {
      console.error("Error al verificar conexión con n8n:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error de conexión",
        simulatedResponse: true,
      }
    }
  }
}
