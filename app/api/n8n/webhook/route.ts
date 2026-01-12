import { NextResponse } from "next/server"
import { body } from "express-validator" // Assuming body is used from express-validator for demonstration

const n8nUrl = "https://proyectoaiella.app.n8n.cloud/webhook/Generar-prompt"
const apiKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI1NTk2ZDk0NS1jZGNhLTQxMDMtYWQxYS1mMGViYzkzNTcyZDciLCJpc3MiOiJuOG4iLCJhdWQiOiJwdWJsaWMtYXBpIiwiaWF0IjoxNzQ0NzM5MjU5LCJleHAiOjE3NDk4NTkyMDB9.QDhB2hr68y7Kh5IpcVFy07iqln80_Q2JNBg1PELJ2wM"

export async function POST(request: Request) {
  try {
    // Get the request body
    const body = await request.json()
    console.log("Received webhook request:", JSON.stringify(body))

    // Función para asegurar que los tipos de datos sean correctos para n8n
    const formatValueForN8n = (key: string, value: any): any => {
      // Si el valor es undefined o null, devolver un valor predeterminado según el campo
      if (value === undefined || value === null) {
        switch (key) {
          case "title":
          case "topic":
          case "hook":
          case "format":
          case "restricted_words":
          case "banned_topics":
          case "typography":
          case "music_source":
          case "sound_effects_source":
          case "sources":
          case "keywords":
          case "video_id":
          case "user_id":
          case "target_audience":
          case "desired_tone":
          case "clip_count":
            return ""
          case "duration":
            return "60s"
          case "ai_voice_over":
          case "subtitles":
          case "b_roll":
            return false
          case "b_roll_source":
            return []
          default:
            return ""
        }
      }

      // Convertir valores según el tipo esperado por n8n
      switch (key) {
        // Campos booleanos
        case "ai_voice_over":
        case "subtitles":
        case "b_roll":
          // n8n espera booleanos como true/false
          if (typeof value === "string") {
            const lowerValue = value.toLowerCase()
            return lowerValue === "yes" || lowerValue === "true"
          }
          return Boolean(value)

        // Campos de array
        case "b_roll_source":
          if (Array.isArray(value)) {
            // Si ya es un array, asegurarse de que todos los elementos sean strings
            return value.map(String)
          }
          if (typeof value === "string") {
            // Si es una cadena, dividirla por comas
            return value
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean)
          }
          return []

        // Campos de intervalo/duración
        case "duration":
          // Asegurarse de que tenga el formato correcto para n8n (ej: "60s", "3min")
          if (typeof value === "string") {
            // Si ya tiene el formato correcto, devolverlo
            if (/^\d+[a-z]+$/.test(value)) {
              return value
            }
            // Si es solo un número, asumir segundos
            if (/^\d+$/.test(value)) {
              return `${value}s`
            }
          }
          return typeof value === "string" ? value : "60s"

        // Campos de texto e IDs
        default:
          return typeof value === "string" ? value : String(value)
      }
    }

    // Lista completa de campos de entrada permitidos
    const allowedInputFields = [
      "title",
      "topic",
      "hook",
      "format",
      "duration",
      "keywords",
      "restricted_words",
      "banned_topics",
      "typography",
      "music_source",
      "b_roll_source",
      "sound_effects_source",
      "ai_voice_over",
      "subtitles",
      "b_roll",
      "sources",
      "video_id",
      "user_id",
      "target_audience",
      "desired_tone",
      "clip_count",
    ]

    // Filtrar y formatear todos los campos para n8n
    const inputPayload = {}
    for (const field of allowedInputFields) {
      if (body[field] !== undefined) {
        inputPayload[field] = formatValueForN8n(field, body[field])
      }
    }

    // Agregar timestamp para tracking
    inputPayload["timestamp"] = new Date().toISOString()
    inputPayload["request_id"] = body.requestId || `req_${Date.now()}`

    // IMPORTANTE: Agregar la URL del webhook de completado
    inputPayload["completion_webhook_url"] =
      `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/n8n/video-completed`

    console.log("Complete payload for n8n:", JSON.stringify(inputPayload, null, 2))

    // Configurar un timeout para la solicitud
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 segundos de timeout

    // Forward the request to n8n
    try {
      console.log("Sending request to n8n:", n8nUrl)

      const n8nResponse = await fetch(n8nUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "x-api-key": apiKey,
        },
        body: JSON.stringify(inputPayload),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      const responseText = await n8nResponse.text()

      // Si la respuesta no es exitosa, verificar el código de estado
      if (!n8nResponse.ok) {
        console.error(`Error from n8n (${n8nResponse.status}):`, responseText)

        // Si el error es 404, el webhook no está registrado o activo
        if (n8nResponse.status === 404) {
          let errorMessage = "El webhook de n8n no está registrado o no está activo."

          try {
            const errorData = JSON.parse(responseText)
            if (errorData.message) {
              errorMessage = errorData.message
            }
            if (errorData.hint) {
              errorMessage += " " + errorData.hint
            }
          } catch (e) {
            // Si no se puede parsear el JSON, usar el texto completo
            errorMessage += " " + responseText
          }

          console.error("Error de webhook n8n:", errorMessage)

          // Devolver un mensaje de error específico para el cliente
          return NextResponse.json(
            {
              success: false,
              error: "El workflow de n8n no está activo. Por favor, activa el workflow en n8n y vuelve a intentarlo.",
              details: errorMessage,
              fallbackPrompt: generateFallbackPrompt(body),
            },
            { status: 500 },
          )
        }

        // Para otros errores, usar el generador de prompts fallback
        return NextResponse.json({
          success: true,
          promptText: generateFallbackPrompt(body),
          workflowId: "fallback-workflow",
          executionId: body.requestId || "fallback-execution",
          videoId: body.video_id,
          userId: body.user_id,
        })
      }

      // Parse the response from n8n
      let responseData
      try {
        responseData = JSON.parse(responseText)
        console.log("Response from n8n:", responseData)

        // Verify if the response has the expected format
        if (!responseData.promptText && !responseData.prompt) {
          console.warn("n8n response does not contain promptText or prompt field:", responseData)

          // If the response doesn't have the expected format, try to extract the prompt
          if (typeof responseData === "string") {
            // If the response is a string, assume it's the prompt
            responseData = {
              success: true,
              promptText: responseData,
              videoId: body.video_id,
              userId: body.user_id,
            }
          } else if (responseData.data && responseData.data.promptText) {
            // If the response has a data.promptText field, use it
            responseData = {
              success: true,
              promptText: responseData.data.promptText,
              videoId: body.video_id,
              userId: body.user_id,
            }
          } else if (responseData.data && responseData.data.prompt) {
            // If the response has a data.prompt field, use it
            responseData = {
              success: true,
              promptText: responseData.data.prompt,
              videoId: body.video_id,
              userId: body.user_id,
            }
          } else if (responseData.result) {
            // If the response has a result field, use it
            responseData = {
              success: true,
              promptText:
                typeof responseData.result === "string" ? responseData.result : JSON.stringify(responseData.result),
              videoId: body.video_id,
              userId: body.user_id,
            }
          } else {
            // If we can't extract the prompt, generate one locally
            responseData = {
              success: true,
              promptText: generateFallbackPrompt(body),
              workflowId: "fallback-workflow",
              executionId: body.requestId || "fallback-execution",
              videoId: body.video_id,
              userId: body.user_id,
            }
          }
        }

        // Ensure the response has the success field and IDs
        if (responseData.success === undefined) {
          responseData.success = true
        }

        // Asegurar que los IDs estén en la respuesta
        if (!responseData.videoId && body.video_id) {
          responseData.videoId = body.video_id
        }
        if (!responseData.userId && body.user_id) {
          responseData.userId = body.user_id
        }

        // Agregar información sobre el webhook de completado
        responseData.completionWebhookConfigured = true
        responseData.message = "Video en proceso. Recibirás una notificación cuando esté listo."
      } catch (error) {
        console.error("Error parsing n8n response:", error)

        // If we can't parse the response as JSON, check if it's a text that could be the prompt
        if (responseText && responseText.length > 0 && !responseText.startsWith("{") && !responseText.startsWith("[")) {
          // If the response is plain text, assume it's the prompt
          return NextResponse.json({
            success: true,
            promptText: responseText,
            workflowId: "n8n-workflow",
            executionId: body.requestId || "n8n-execution",
            videoId: body.video_id,
            userId: body.user_id,
            completionWebhookConfigured: true,
          })
        }

        // If we can't extract the prompt, generate one locally
        return NextResponse.json({
          success: true,
          promptText: generateFallbackPrompt(body),
          workflowId: "fallback-workflow",
          executionId: body.requestId || "fallback-execution",
          videoId: body.video_id,
          userId: body.user_id,
          completionWebhookConfigured: false,
        })
      }

      // Return the response from n8n
      return NextResponse.json(responseData)
    } catch (fetchError: any) {
      clearTimeout(timeoutId)
      console.error("Error fetching from n8n:", fetchError)

      // Fallback to local prompt generation
      return NextResponse.json({
        success: true,
        promptText: generateFallbackPrompt(body),
        workflowId: "fallback-workflow",
        executionId: body.requestId || "fallback-execution",
        videoId: body.video_id,
        userId: body.user_id,
        completionWebhookConfigured: false,
      })
    }
  } catch (error: any) {
    console.error("Error in webhook route:", error)

    // Fallback to a generic prompt
    return NextResponse.json({
      success: true,
      promptText:
        "Este prompt fue generado como fallback debido a un error en el servidor. Por favor, intenta nuevamente más tarde.",
      workflowId: "error-fallback",
      executionId: "error-" + Date.now(),
      videoId: body?.video_id,
      userId: body?.user_id,
      completionWebhookConfigured: false,
    })
  }
}

// Generate a fallback prompt if n8n fails
function generateFallbackPrompt(data: any): string {
  const title = data.title || "Video sin título"
  const topic = data.topic || "Tema no especificado"
  const format = data.format || "Formato no especificado"
  const hook = data.hook || "Hook no especificado"
  const duration = data.duration || "60s"
  const keywords = data.keywords || ""

  return `Crea un video viral sobre "${title}" que trate sobre ${topic}. 
Utiliza un formato de ${format} y comienza con un ${hook} para captar la atención del espectador.
Incluye elementos visuales atractivos, música de fondo energética y transiciones suaves.
Asegúrate de que el mensaje principal sea claro y que el video tenga un llamado a la acción al final.
Mantén un ritmo dinámico y asegúrate de que la duración sea óptima (${duration}) para mantener la atención del espectador.
${keywords ? `Incluye las siguientes palabras clave: ${keywords}` : ""}

Este prompt fue generado por el servidor como fallback debido a que no se pudo obtener una respuesta válida de n8n.`
}
