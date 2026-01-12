import { type NextRequest, NextResponse } from "next/server"
import { ImageGenerationService } from "@/lib/services/image-generation-service"
import { AuthService } from "@/lib/services/auth-service"

// Endpoint para obtener los datos de generación de un video
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const videoId = params.id

    // Verificar autenticación
    const authService = new AuthService()
    const session = await authService.getSession()

    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Obtener los datos de generación
    const result = await ImageGenerationService.getVideoGenerationData(videoId)

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 })
    }

    return NextResponse.json(result.data)
  } catch (error) {
    console.error("Error al obtener datos de generación:", error)
    return NextResponse.json({ error: "Error al obtener datos de generación" }, { status: 500 })
  }
}

// Endpoint para guardar los datos de generación de un video
export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const videoId = params.id
    const data = await request.json()

    // Verificar autenticación
    const authService = new AuthService()
    const session = await authService.getSession()

    if (!session) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Guardar los datos de generación
    const result = await ImageGenerationService.saveVideoGenerationData(videoId, data)

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error al guardar datos de generación:", error)
    return NextResponse.json({ error: "Error al guardar datos de generación" }, { status: 500 })
  }
}
