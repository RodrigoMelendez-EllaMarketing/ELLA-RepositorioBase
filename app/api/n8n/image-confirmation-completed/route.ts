import { type NextRequest, NextResponse } from "next/server"

// Almacenamiento temporal en memoria para las URLs de imágenes confirmadas
const confirmedImages = new Map<string, { image_url: string; timestamp: number }>()

// Limpiar imágenes antiguas (más de 10 minutos)
setInterval(() => {
  const now = Date.now()
  for (const [videoId, data] of confirmedImages.entries()) {
    if (now - data.timestamp > 10 * 60 * 1000) {
      confirmedImages.delete(videoId)
    }
  }
}, 5 * 60 * 1000) // Ejecutar cada 5 minutos

export async function POST(request: NextRequest) {
  try {
    console.log("=== WEBHOOK: IMAGEN CONFIRMADA COMPLETADA ===")

    // Intentar obtener video_id de query params primero
    const { searchParams } = new URL(request.url)
    let video_id = searchParams.get("video_id")

    const body = await request.json()
    console.log("Datos recibidos de n8n:", JSON.stringify(body, null, 2))
    console.log("video_id de query params:", video_id)

    // Si no hay video_id en query params, intentar obtenerlo del body
    if (!video_id) {
      video_id = body.video_id || body.videoId || null
    }

    // Extraer la URL de la imagen
    const image_url = body.image_url || body.imageUrl || body.url || null

    if (!video_id) {
      console.error("video_id es requerido")
      return NextResponse.json({ success: false, error: "video_id es requerido" }, { status: 400 })
    }

    if (!image_url) {
      console.error("image_url es requerido")
      return NextResponse.json({ success: false, error: "image_url es requerido" }, { status: 400 })
    }

    // Guardar la URL de la imagen confirmada temporalmente
    confirmedImages.set(video_id, {
      image_url,
      timestamp: Date.now(),
    })

    console.log("✅ URL de imagen confirmada guardada para video_id:", video_id, "URL:", image_url)

    return NextResponse.json({
      success: true,
      message: "URL de imagen confirmada recibida correctamente",
      video_id,
      image_url,
    })
  } catch (error) {
    console.error("=== ERROR EN WEBHOOK IMAGEN CONFIRMADA ===", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado",
      },
      { status: 500 },
    )
  }
}

// Endpoint GET para consultar si hay una imagen confirmada lista
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const video_id = searchParams.get("video_id")

    if (!video_id) {
      return NextResponse.json({ success: false, error: "video_id es requerido" }, { status: 400 })
    }

    const imageData = confirmedImages.get(video_id)

    if (!imageData) {
      return NextResponse.json({ success: true, ready: false, image_url: null })
    }

    // Marcar como leído y eliminar después de devolver
    const image_url = imageData.image_url
    confirmedImages.delete(video_id)

    return NextResponse.json({
      success: true,
      ready: true,
      image_url,
    })
  } catch (error) {
    console.error("Error consultando imagen confirmada:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado",
      },
      { status: 500 },
    )
  }
}
