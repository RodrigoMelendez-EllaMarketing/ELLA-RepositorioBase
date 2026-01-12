import { type NextRequest, NextResponse } from "next/server"

// Almacenamiento temporal en memoria (se limpia al reiniciar el servidor)
const pendingImages = new Map<string, { images: any[]; timestamp: number }>()

// Limpiar imágenes antiguas (más de 10 minutos)
setInterval(() => {
  const now = Date.now()
  for (const [videoId, data] of pendingImages.entries()) {
    if (now - data.timestamp > 10 * 60 * 1000) {
      pendingImages.delete(videoId)
    }
  }
}, 5 * 60 * 1000) // Ejecutar cada 5 minutos

export async function POST(request: NextRequest) {
  try {
    console.log("=== WEBHOOK: IMAGEN DE NOTICIA COMPLETADA ===")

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

    // Extraer datos del webhook de n8n
    // El formato esperado es un array con objetos que tienen un array de imágenes
    // Ejemplo: [{ images: [{ url: "...", ... }], description: "" }]
    let imagesData: any[] = []
    
    if (Array.isArray(body)) {
      // Si el body es directamente un array
      imagesData = body
    } else if (body?.data) {
      // Si el body tiene una propiedad data
      imagesData = Array.isArray(body.data) ? body.data : [body.data]
    } else if (body?.images && Array.isArray(body.images)) {
      // Si el body tiene directamente un array de imágenes
      imagesData = [{ images: body.images }]
    } else if (body) {
      // Si el body es un objeto único
      imagesData = [body]
    }

    console.log("imagesData procesado:", JSON.stringify(imagesData, null, 2))

    if (!imagesData || imagesData.length === 0) {
      console.error("No se recibieron datos de imágenes")
      return NextResponse.json({ success: false, error: "No se recibieron datos de imágenes" }, { status: 400 })
    }

    if (!video_id) {
      console.error("video_id es requerido (debe estar en query params o en el body)")
      return NextResponse.json({ success: false, error: "video_id es requerido" }, { status: 400 })
    }

    // Extraer todas las imágenes (máximo 3)
    const allImages: any[] = []
    for (const item of imagesData) {
      if (item?.images && Array.isArray(item.images)) {
        for (const img of item.images) {
          if (img?.url && allImages.length < 3) {
            allImages.push({
              url: img.url,
              content_type: img.content_type || "image/png",
              file_name: img.file_name || img.url.split("/").pop() || "image.png",
              file_size: img.file_size || null,
              width: img.width || null,
              height: img.height || null,
            })
          }
        }
      }
    }

    if (allImages.length === 0) {
      console.error("No se encontraron imágenes válidas en la respuesta")
      return NextResponse.json({ success: false, error: "No se encontraron imágenes válidas" }, { status: 400 })
    }

    // Guardar las imágenes temporalmente en memoria
    pendingImages.set(video_id, {
      images: allImages,
      timestamp: Date.now(),
    })

    console.log("✅ Imágenes guardadas temporalmente para video_id:", video_id, "Total:", allImages.length)

    return NextResponse.json({
      success: true,
      message: "Imágenes recibidas correctamente",
      video_id,
      images_count: allImages.length,
    })
  } catch (error) {
    console.error("=== ERROR EN WEBHOOK IMAGEN COMPLETADA ===", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado",
      },
      { status: 500 },
    )
  }
}

// Endpoint GET para consultar si hay imágenes listas
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const video_id = searchParams.get("video_id")

    if (!video_id) {
      return NextResponse.json({ success: false, error: "video_id es requerido" }, { status: 400 })
    }

    const imageData = pendingImages.get(video_id)

    if (!imageData) {
      return NextResponse.json({ success: true, ready: false, images: [] })
    }

    // Marcar como leído y eliminar después de devolver
    const images = imageData.images
    pendingImages.delete(video_id)

    return NextResponse.json({
      success: true,
      ready: true,
      images,
    })
  } catch (error) {
    console.error("Error consultando imágenes:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado",
      },
      { status: 500 },
    )
  }
}
