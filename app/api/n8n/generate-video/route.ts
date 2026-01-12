import { type NextRequest, NextResponse } from "next/server"
import { N8nService } from "@/lib/services/n8n-service"

export async function POST(request: NextRequest) {
  try {
    console.log("=== Endpoint N8N Generate Video ===")

    const body = await request.json()
    console.log("Datos recibidos:", {
      hasTitle: !!body.titulo,
      hasTopic: !!body.tema_principal,
      hasVideoId: !!body.videoId,
      hasUserId: !!body.userId,
      // No logear datos sensibles completos
    })

    // Validar datos requeridos
    if (!body.videoId || !body.userId) {
      console.error("Faltan datos requeridos:", { videoId: !!body.videoId, userId: !!body.userId })
      return NextResponse.json({ success: false, error: "videoId y userId son requeridos" }, { status: 400 })
    }

    // Mapear y enviar a n8n
    const n8nPayload = N8nService.mapFormDataToN8nPayload(body, body.videoId, body.userId)

    console.log("Enviando a n8n con payload mapeado:", {
      title: n8nPayload.title,
      topic: n8nPayload.topic,
      format: n8nPayload.format,
      location: n8nPayload.location,
      duration: n8nPayload.duration,
      clip_count: n8nPayload.clip_count,
    })

    const result = await N8nService.sendToN8n(n8nPayload)

    if (!result.success) {
      console.error("Error al enviar a n8n:", result.error)
      return NextResponse.json({ success: false, error: result.error }, { status: 500 })
    }

    console.log("Video enviado a n8n exitosamente")

    return NextResponse.json({
      success: true,
      message: "Video enviado a n8n para procesamiento",
      executionId: result.executionId,
      workflowId: result.workflowId,
      data: result.data,
    })
  } catch (error) {
    console.error("Error en endpoint generate-video:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Error interno del servidor",
      },
      { status: 500 },
    )
  }
}
