import { type NextRequest, NextResponse } from "next/server"

// Webhook para crear notas desde noticias existentes
const NEWS_WEBHOOK_URL = "https://proyectoaiella.app.n8n.cloud/webhook/Noticias_Interfaz"

export async function POST(request: NextRequest) {
  try {
    const { url, title, sourceName, date, tema_nota, cta, hashtags_forzados, opinion, user_id, video_id } = await request.json()

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "La URL de la noticia es requerida" }, { status: 400 })
    }

    if (!NEWS_WEBHOOK_URL) {
      return NextResponse.json({ error: "Webhook de n8n no configurado" }, { status: 500 })
    }

    const payload = {
      url,
      title: typeof title === "string" ? title : undefined,
      sourceName: typeof sourceName === "string" ? sourceName : undefined,
      date: typeof date === "string" ? date : undefined,
      tema_nota: typeof tema_nota === "string" ? tema_nota : undefined,
      cta: typeof cta === "string" ? cta : undefined,
      hashtags_forzados: typeof hashtags_forzados === "string" ? hashtags_forzados : undefined,
      opinion: typeof opinion === "string" ? opinion : undefined,
      user_id: typeof user_id === "string" ? user_id : undefined,
      video_id: typeof video_id === "string" ? video_id : undefined,
    }

    const response = await fetch(NEWS_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("[N8N] Webhook responded with error:", errorText)
      return NextResponse.json({ error: "Error al enviar la noticia al webhook" }, { status: 502 })
    }

    const responseText = await response.text()
    let responseData: unknown = null
    try {
      responseData = responseText ? JSON.parse(responseText) : null
    } catch {
      responseData = responseText
    }

    return NextResponse.json({ success: true, data: responseData })
  } catch (error) {
    console.error("[N8N] Error sending news link:", error)
    return NextResponse.json({ error: "No se pudo procesar la solicitud" }, { status: 500 })
  }
}
