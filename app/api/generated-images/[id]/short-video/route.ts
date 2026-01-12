import { type NextRequest, NextResponse } from "next/server"
import { ImageGenerationService } from "@/lib/services/image-generation-service"
import { authService } from "@/lib/services/auth-service"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Verificar autenticación
    const authResult = await authService.authenticateRequest(request)
    if (!authResult.success) {
      return NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 })
    }

    const imageId = Number.parseInt(params.id)
    if (isNaN(imageId)) {
      return NextResponse.json({ success: false, error: "ID de imagen inválido" }, { status: 400 })
    }

    // Obtener datos de la solicitud
    const data = await request.json()

    if (!data.short_video_url) {
      return NextResponse.json({ success: false, error: "Falta el campo requerido: short_video_url" }, { status: 400 })
    }

    // Actualizar la URL del video corto
    const result = await ImageGenerationService.updateShortVideoUrl(imageId, data.short_video_url)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error al procesar la solicitud:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}
