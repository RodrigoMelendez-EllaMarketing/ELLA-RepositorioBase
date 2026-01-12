import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    console.log("=== N8N SEND GUION NARRATIVO ROUTE (single-clip) ===")

    const data: any = await request.json()

    // Log básico (sin clips ni cantidad_clips)
    console.log("Data received (single-clip):", {
      video_id: data.video_id,
      user_id: data.user_id,
      title: data.title,
      seed: data.seed,
      con_audio: data.con_audio,
    })

    // Config N8N
    const n8nUrl = process.env.N8N_WORKFLOW_URL || process.env.N8N_NEWS_WORKFLOW_URL
    const apiKey = process.env.N8N_API_KEY

    console.log("N8N Configuration:", {
      url: n8nUrl ? "✅ URL configured" : "❌ URL missing",
      apiKey: apiKey ? "✅ API Key configured" : "❌ API Key missing",
    })

    if (!n8nUrl || !apiKey) {
      console.error("❌ N8N configuration missing")
      return NextResponse.json(
        { success: false, error: "N8N configuration missing" },
        { status: 500 }
      )
    }

    // Normalizar seed y formatear payload plano (un solo clip por POST)
    const finalSeed =
      Number.isInteger(data.seed) && data.seed >= 0 && data.seed <= 2147483647
        ? data.seed
        : Math.floor(Math.random() * 1_000_000_000)

    const payload = {
      // Identificadores
      video_id: data.video_id,
      user_id: data.user_id,
      title: data.title ?? "",

      // Assistant / metadatos
      ID_Assistant: data.ID_Assistant ?? "asst_XXXX",
      source: "tiktok_viral_generator_guion_narrativo",
      type: "guion_narrativo",
      timestamp: new Date().toISOString(),
      completion_webhook_url: data.completion_webhook_url ?? null,

      // Opciones globales
      con_audio: !!data.con_audio,
      referencia_estetica: data.referencia_estetica ?? data.inspiracion_estetica ?? null,
      idioma_voz: data.con_audio ? (data.idioma_voz ?? "en") : null,

      // Coherencia visual
      seed: finalSeed,

      // Campos del CLIP ÚNICO — en plano
      personaje_principal: data.personaje_principal,
      movimientos_personaje: data.movimientos_personaje ?? null,
      escenario: data.escenario ?? null,
      angulo_camara: data.angulo_camara ?? null,
      tipo_luz: data.tipo_luz ?? null,
      efectos_sonido: data.efectos_sonido ?? null,
      guion_personaje: data.con_audio ? (data.guion_personaje ?? null) : null,
      paleta_color: data.paleta_color ?? null,
      movimiento_camara: data.movimiento_camara ?? null,

      // Parámetros técnicos fijos para Veo3
      duration: "8s",
      aspect_ratio: "9:16",
      resolution: "1080p",
    }

    console.log("🚀 Sending single-clip payload to N8N:", n8nUrl)

    const response = await fetch(n8nUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
    })

    console.log("📊 N8N Response Status:", response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error("❌ N8N API Error:", {
        status: response.status,
        statusText: response.statusText,
        error: errorText,
      })
      return NextResponse.json(
        {
          success: false,
          error: `N8N API error: ${response.status} - ${response.statusText}`,
          details: errorText,
        },
        { status: response.status }
      )
    }

    let result: any = null
    try { result = await response.json() } catch {}
    console.log("✅ N8N Response successful")

    return NextResponse.json({ success: true, data: result })
  } catch (error) {
    console.error("💥 Error in send-guion-narrativo route:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to send guion narrativo data",
      },
      { status: 500 }
    )
  }
}
