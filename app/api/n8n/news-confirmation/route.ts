import { type NextRequest, NextResponse } from "next/server"

const NEWS_CONFIRMATION_WEBHOOK_URL =
  process.env.N8N_NEWS_CONFIRMATION_WEBHOOK_URL ??
  "https://proyectoaiella.app.n8n.cloud/webhook/Nota_Confirmacion"

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json()

    if (!NEWS_CONFIRMATION_WEBHOOK_URL) {
      return NextResponse.json({ error: "Webhook de confirmación no configurado" }, { status: 500 })
    }

    const response = await fetch(NEWS_CONFIRMATION_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("[N8N] Confirmation webhook error:", errorText)
      return NextResponse.json({ error: "Error al enviar la confirmación al webhook" }, { status: 502 })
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
    console.error("[N8N] Error confirming note:", error)
    return NextResponse.json({ error: "No se pudo procesar la solicitud de confirmación" }, { status: 500 })
  }
}
