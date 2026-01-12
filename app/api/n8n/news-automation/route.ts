import { type NextRequest, NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/api/auth"

const NEWS_AUTOMATION_WEBHOOK_URL =
  process.env.N8N_WEBHOOK_URL_NEWS ?? process.env.N8N_WEBHOOK_URL ?? "https://proyectoaiella.app.n8n.cloud/webhook/Noticias_Interfaz"

export async function POST(request: NextRequest) {
  const auth = await getAuthenticatedUser(request)
  if (!auth) return new Response(JSON.stringify({ success: false, error: "No autorizado" }), { status: 401 })
  const { user } = auth

  try {
    const {
      video_id,
      tema_nota,
      formato_salida,
      tono,
      emocion_predominante,
      enfoque_editorial,
      audiencia,
      longitud_nota,
      cta,
      hashtags_forzados,
      idioma,
      revision_humana,
      opinion,
    } = await request.json()

    if (!video_id || !tema_nota || !formato_salida || !tono || !emocion_predominante || !enfoque_editorial || !audiencia || !longitud_nota || !idioma) {
      return NextResponse.json({ error: "Faltan campos requeridos" }, { status: 400 })
    }

    if (!NEWS_AUTOMATION_WEBHOOK_URL) {
      return NextResponse.json({ error: "Webhook de n8n no configurado" }, { status: 500 })
    }

    const payload = {
      video_id,
      user_id: user.id,
      ID_Assistant: "asst_YXPf9pvNDqktxU0eTsmjBSul",
      tema_nota,
      formato_salida,
      tono,
      emocion_predominante,
      enfoque_editorial,
      audiencia,
      longitud_nota,
      cta: cta || undefined,
      hashtags_forzados: hashtags_forzados || undefined,
      idioma,
      revision_humana: revision_humana ?? false,
      timestamp: new Date().toISOString(),
      type: "noticias",
      source: "news_automation_generator",
      opinion: opinion || undefined,
    }

    const response = await fetch(NEWS_AUTOMATION_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("[N8N] News automation webhook error:", errorText)
      return NextResponse.json({ error: "Error al enviar la automatización al webhook" }, { status: 502 })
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
    console.error("[N8N] Error sending news automation:", error)
    return NextResponse.json({ error: "No se pudo procesar la solicitud" }, { status: 500 })
  }
}
