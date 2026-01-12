import { type NextRequest, NextResponse } from "next/server"

const NEWS_IMAGE_WEBHOOK_URL =
  process.env.NEXT_PUBLIC_N8N_NEWS_IMAGE_WEBHOOK_URL ??
  "https://proyectoaiella.app.n8n.cloud/webhook/Generación_Imagenes_Noticias"


export async function POST(request: NextRequest) {
  try {
    const { video_id, title, user_id, aspect_ratio, image_prompt } = await request.json()

    if (!video_id || !title || !user_id || !aspect_ratio) {
      return NextResponse.json({ error: "video_id, title, user_id y aspect_ratio son requeridos" }, { status: 400 })
    }

    if (!NEWS_IMAGE_WEBHOOK_URL) {
      return NextResponse.json({ error: "Webhook de imágenes no configurado" }, { status: 500 })
    }

    // Construir la URL del webhook de completado con video_id como query param
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")
    const completionWebhookUrl = `${baseUrl}/api/n8n/news-image-completed?video_id=${encodeURIComponent(video_id)}`

    console.log("[N8N] Enviando solicitud de imagen con webhook de completado:", completionWebhookUrl)

    const payload = {
      video_id,
      title,
      user_id,
      prompt: image_prompt,
      num_images: 2,
      aspect_ratio,
      output_format: "png",
      resolution: "1K",
      completion_webhook_url: completionWebhookUrl,
    }

    // Crear un AbortController con timeout de 2 minutos (120 segundos)
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 120000) // 2 minutos

    try {
      const response = await fetch(NEWS_IMAGE_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      // Verificar si la respuesta es HTML (error de Cloudflare)
      const contentType = response.headers.get("content-type") || ""
      const responseText = await response.text()

      if (contentType.includes("text/html") || responseText.trim().startsWith("<!DOCTYPE")) {
        console.error("[N8N] Imagen webhook error: Respuesta HTML (posible timeout de Cloudflare)")
        // Si es un timeout, consideramos que la solicitud fue enviada pero no completada
        return NextResponse.json({
          success: true,
          message: "Solicitud enviada. La imagen se está generando y estará disponible pronto.",
          timeout: true,
        })
      }

      if (!response.ok) {
        console.error("[N8N] Imagen webhook error:", responseText.substring(0, 500))
        return NextResponse.json(
          { error: "Error al enviar la solicitud de imagen. Por favor, intenta de nuevo." },
          { status: 502 }
        )
      }

      let responseData: unknown = null
      try {
        responseData = responseText ? JSON.parse(responseText) : null
      } catch {
        responseData = responseText
      }

      return NextResponse.json({ success: true, data: responseData })
    } catch (error) {
      clearTimeout(timeoutId)

      // Manejar timeout específicamente
      if (error instanceof Error && error.name === "AbortError") {
        console.error("[N8N] Imagen webhook timeout: La solicitud tardó demasiado")
        return NextResponse.json({
          success: true,
          message: "Solicitud enviada. La generación de imágenes puede tardar varios minutos. Por favor, verifica más tarde.",
          timeout: true,
        })
      }

      throw error
    }
  } catch (error) {
    console.error("[N8N] Error generating image:", error)
    return NextResponse.json({ error: "No se pudo procesar la solicitud" }, { status: 500 })
  }
}
