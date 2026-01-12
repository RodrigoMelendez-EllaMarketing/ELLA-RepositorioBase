import { type NextRequest, NextResponse } from "next/server"
import { ImageGenerationService } from "@/lib/services/image-generation-service"
import { authService } from "@/lib/services/auth-service"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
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

    // Obtener la imagen generada
    const result = await ImageGenerationService.getImageById(imageId)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 })
    }

    return NextResponse.json({ success: true, image: result.image })
  } catch (error) {
    console.error("Error al procesar la solicitud:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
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

    // Actualizar la imagen generada
    const result = await ImageGenerationService.updateGeneratedImage(imageId, data)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error al procesar la solicitud:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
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

    // Eliminar la imagen generada
    const result = await ImageGenerationService.deleteImage(imageId)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error al procesar la solicitud:", error)
    return NextResponse.json({ success: false, error: "Error interno del servidor" }, { status: 500 })
  }
}
