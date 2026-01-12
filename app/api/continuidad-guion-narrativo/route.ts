export async function POST(request: Request) {
  try {
    const body = await request.json()

    const {
      mode,
      videoId,
      userId,
      title,
      prompt,
      image_url,
      aspect_ratio,
      duration,
      generate_audio,
      resolution,
      video_url,
    } = body || {}

    if (!videoId || !userId || !title || !prompt) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Faltan datos obligatorios para la continuidad",
        }),
        { status: 400 }
      )
    }

    const payload = {
      mode: mode || "initial",
      videoId,
      userId,
      title,
      prompt,
      image_url: image_url ?? null,
      video_url: video_url ?? null,
      aspect_ratio: aspect_ratio ?? null,
      duration: duration ?? null,
      generate_audio: typeof generate_audio === "boolean" ? generate_audio : true,
      resolution: resolution ?? null,
    }

    const webhookUrl = "https://proyectoaiella.app.n8n.cloud/webhook/Continuidad_Narrativo"

    const webhookResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })

    const data = await webhookResponse.json().catch(() => ({}))

    if (!webhookResponse.ok) {
      return new Response(
        JSON.stringify({
          success: false,
          error: data.error || "Error al llamar al webhook de continuidad",
        }),
        { status: webhookResponse.status }
      )
    }

    return new Response(
      JSON.stringify({
        success: true,
        ...data,
      }),
      { status: 200 }
    )
  } catch (error: any) {
    console.error("Error en /api/continuidad-guion-narrativo:", error)
    return new Response(
      JSON.stringify({
        success: false,
        error: "Error interno al procesar la continuidad",
      }),
      { status: 500 }
    )
  }
}
