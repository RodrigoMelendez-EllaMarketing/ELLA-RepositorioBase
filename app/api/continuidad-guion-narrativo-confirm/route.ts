export async function POST(request: Request) {
  try {
    const body = await request.json()

    const { videoId, userId, title, video_url, continuidad } = body || {}

    if (!videoId || !userId || !title || !continuidad) {
      return new Response(
        JSON.stringify({
          success: false,
          error: "Faltan datos obligatorios para confirmar la continuidad",
        }),
        { status: 400 },
      )
    }

    const payload = {
      videoId,
      userId,
      title,
      video_url: video_url ?? null,
      continuidad,
    }

    const webhookUrl =
      "https://proyectoaiella.app.n8n.cloud/webhook/ContinuidadNarrativo-Resp"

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
          error: data.error || "Error al llamar al webhook de confirmación",
        }),
        { status: webhookResponse.status },
      )
    }

    return new Response(
      JSON.stringify({
        success: true,
        ...data,
      }),
      { status: 200 },
    )
  } catch (error: any) {
    console.error("Error en /api/continuidad-guion-narrativo-confirm:", error)
    return new Response(
      JSON.stringify({
        success: false,
        error: "Error interno al confirmar la continuidad",
      }),
      { status: 500 },
    )
  }
}
