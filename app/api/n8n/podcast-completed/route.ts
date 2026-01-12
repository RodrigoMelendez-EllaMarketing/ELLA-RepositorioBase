import { type NextRequest, NextResponse } from "next/server"
import { updateVideoStatus } from "@/lib/services/video-service"

export async function POST(request: NextRequest) {
  try {
    console.log("=== WEBHOOK: PODCAST COMPLETADO ===")

    const body = await request.json()
    console.log("Datos recibidos de n8n:", body)

    const { video_id, status, processed_video_url, execution_id } = body

    if (!video_id) {
      console.error("video_id es requerido")
      return NextResponse.json({ success: false, error: "video_id es requerido" }, { status: 400 })
    }

    // Actualizar el estado del video en la base de datos
    const updateResult = await updateVideoStatus(video_id, status || "completed")

    if (!updateResult.success) {
      console.error("Error al actualizar estado del video:", updateResult.error)
      return NextResponse.json({ success: false, error: updateResult.error }, { status: 500 })
    }

    // Si n8n proporcionó una URL del video procesado, podríamos actualizarla
    if (processed_video_url) {
      console.log("Video procesado disponible en:", processed_video_url)
      // Aquí podrías actualizar la URL del video procesado en la base de datos
    }

    console.log("✅ Podcast completado y actualizado:", {
      video_id,
      status: status || "completed",
      execution_id,
    })

    return NextResponse.json({
      success: true,
      message: "Podcast procesado exitosamente",
    })
  } catch (error) {
    console.error("=== ERROR EN WEBHOOK PODCAST COMPLETADO ===", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado",
      },
      { status: 500 },
    )
  }
}
