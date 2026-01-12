import { type NextRequest, NextResponse } from "next/server"
import { ImageGenerationService } from "@/lib/services/image-generation-service"
import { authService } from "@/lib/services/auth-service"

export async function POST(request: NextRequest) {
  try {
    // Verificar autenticación
    const authResult = await authService.authenticateRequest(request)
    if (!authResult.success) {
      return NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 })
    }

    // Obtener datos de la solicitud
    const data = await request.json()

    // Validar datos requeridos
    if (!data.scene_number || !data.prompt_image || !data.image_url) {
      return NextResponse.json(
        { success: false, error: "Faltan campos requeridos: scene_number, prompt_image, image_url" },
        { status: 400 },
      )
    }

    // Guardar la imagen generada
    const result = await ImageGenerationService.saveGeneratedImage({
      scene_number: data.scene_number,
      prompt_image: data.prompt_image,
      image_url: data.image_url,
      video_id: data.video_id,
      short_video_url: data.short_video_url || null,
    })

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 })
    }

    return NextResponse.json({ success: true, imageId: result.imageId })
  } catch (error) {
    console.error("Error al procesar la solicitud:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    // Verificar autenticación
    const authResult = await authService.authenticateRequest(request)
    if (!authResult.success) {
      return NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 })
    }

    // Obtener parámetros de consulta
    const url = new URL(request.url)
    const videoId = url.searchParams.get("videoId")

    if (!videoId) {
      return NextResponse.json({ success: false, error: "Se requiere el parámetro videoId" }, { status: 400 })
    }

    // Obtener imágenes generadas para el video
    const result = await ImageGenerationService.getImagesByVideoId(videoId)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 })
    }

    return NextResponse.json({ success: true, images: result.images })
  } catch (error) {
    console.error("Error al procesar la solicitud:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}
