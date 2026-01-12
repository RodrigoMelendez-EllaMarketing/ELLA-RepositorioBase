import { NextResponse } from "next/server"

// Webhook para confirmar y generar el video después de la revisión
const VIDEO_DIRECTO_CONFIRM_WEBHOOK_URL = "https://proyectoaiella.app.n8n.cloud/webhook/videoDirecto-Resp"

export async function POST(request: Request) {
  try {
    const bodyText = await request.text()
    let payload: any
    try {
      payload = JSON.parse(bodyText)
    } catch {
      return NextResponse.json({ success: false, error: "Invalid JSON body" }, { status: 400 })
    }

    const { video_id, user_id, title, imageUrl, items } = payload

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ success: false, error: "Items de revisión requeridos" }, { status: 400 })
    }

    // Preparar el payload para n8n con los items confirmados
    const forwardBody = JSON.stringify({
      video_id,
      user_id,
      title,
      ...(imageUrl && { imageUrl }),
      items,
      timestamp: new Date().toISOString(),
    })

    console.log("[VIDEO-DIRECTO-CONFIRM] Enviando confirmación a n8n:", {
      video_id,
      user_id,
      title,
      imageUrl,
      itemsCount: items.length,
    })

    // Forward a n8n webhook
    const resp = await fetch(VIDEO_DIRECTO_CONFIRM_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: forwardBody,
      cache: "no-store",
    })

    const text = await resp.text()
    if (!resp.ok) {
      console.error("[VIDEO-DIRECTO-CONFIRM] Error en respuesta de n8n:", text)
      return NextResponse.json(
        { success: false, status: resp.status, error: text || "Error from n8n" },
        { status: 502 },
      )
    }

    // Try JSON if possible, else return text
    try {
      const json = JSON.parse(text)
      return NextResponse.json({ success: true, data: json })
    } catch {
      return NextResponse.json({ success: true, data: text })
    }
  } catch (err) {
    console.error("[VIDEO-DIRECTO-CONFIRM] Error procesando confirmación:", err)
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Unexpected error" },
      { status: 500 },
    )
  }
}
