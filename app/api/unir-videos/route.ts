import { NextRequest, NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/api/auth"

export async function POST(request: NextRequest) {
  try {
    type VideoRecord = {
      id: string
      url: string | null
      title: string | null
      user_id: string
    }

    // Autenticar usuario
    const auth = await getAuthenticatedUser(request)
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "No autorizado" },
        { status: 401 }
      )
    }

    const { supabase, user } = auth

    // Obtener los IDs de los videos del body
    const body = await request.json()
    const { videoId1, videoId2 } = body

    // Validar que se proporcionaron ambos IDs
    if (!videoId1 || !videoId2) {
      return NextResponse.json(
        { success: false, error: "Se requieren ambos IDs de video" },
        { status: 400 }
      )
    }

    // Validar que los videos existen y pertenecen al usuario
    const { data: videos, error: videosError } = await supabase
      .from("videos")
      .select("id, url, title, user_id")
      .in("id", [videoId1, videoId2])
      .eq("user_id", user.id)
      .returns<VideoRecord[]>()

    if (videosError) {
      console.error("Error al obtener videos:", videosError)
      return NextResponse.json(
        { success: false, error: "Error al verificar los videos" },
        { status: 500 }
      )
    }

    if (!videos || videos.length !== 2) {
      return NextResponse.json(
        { success: false, error: "Uno o ambos videos no fueron encontrados o no pertenecen al usuario" },
        { status: 404 }
      )
    }

    // Encontrar cada video específico
    const video1 = videos.find((v: VideoRecord) => v.id === videoId1)
    const video2 = videos.find((v: VideoRecord) => v.id === videoId2)

    if (!video1 || !video2) {
      return NextResponse.json(
        { success: false, error: "No se pudieron encontrar los videos" },
        { status: 404 }
      )
    }

    // Validar que ambos videos tengan URL
    if (!video1.url) {
      return NextResponse.json(
        { success: false, error: "El primer video no tiene una URL en Supabase" },
        { status: 400 }
      )
    }

    if (!video2.url) {
      return NextResponse.json(
        { success: false, error: "El segundo video no tiene una URL en Supabase" },
        { status: 400 }
      )
    }

    // Preparar el payload para n8n según el formato solicitado
    const buildStorageKey = (video: VideoRecord) => {
      if (!video?.url) return null

      try {
        const decodedUrl = decodeURIComponent(video.url)
        const storagePathMatch = decodedUrl.match(/storage\/v1\/object\/public\/[^/]+\/(.+)$/)
        if (storagePathMatch && storagePathMatch[1]) {
          return storagePathMatch[1]
        }

        const [, bucketAndPath] = decodedUrl.split("/storage/v1/object/public/")
        if (bucketAndPath) {
          const [, ...pathParts] = bucketAndPath.split("/")
          if (pathParts.length > 0) {
            return pathParts.join("/")
          }
        }
      } catch (error) {
        console.warn("[API UNIR VIDEOS] No se pudo decodificar la URL del video:", error)
      }

      return null
    }

    const payload = [
      {
        Key: buildStorageKey(video1) || "",
        Url: video1.url || "",
        Id: video1.id,
        Title: video1.title || "",
        UserId: user.id,
      },
      {
        Key: buildStorageKey(video2) || "",
        Url: video2.url || "",
        Id: video2.id,
        Title: video2.title || "",
        UserId: user.id,
      },
    ]

    if (!payload[0].Key || !payload[1].Key) {
      return NextResponse.json(
        { success: false, error: "No se pudo determinar la ruta de almacenamiento de uno o ambos videos" },
        { status: 400 },
      )
    }

    console.log("[API UNIR VIDEOS] Enviando datos al webhook:", payload)

    // Enviar al webhook de n8n
    const n8nUrl = "https://proyectoaiella.app.n8n.cloud/webhook/Unir_Videos"

    const n8nResponse = await fetch(n8nUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })

    if (!n8nResponse.ok) {
      const errorText = await n8nResponse.text()
      console.error("[API UNIR VIDEOS] Error del webhook:", errorText)
      return NextResponse.json(
        {
          success: false,
          error: `Error al unir videos: ${n8nResponse.status}`,
          details: errorText,
        },
        { status: n8nResponse.status }
      )
    }

    const result = await n8nResponse.json().catch(() => ({}))
    console.log("[API UNIR VIDEOS] Respuesta del webhook:", result)

    return NextResponse.json({
      success: true,
      message: "Videos enviados para unir correctamente",
      data: result,
    })
  } catch (error) {
    console.error("[API UNIR VIDEOS] Error inesperado:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado al unir videos",
      },
      { status: 500 }
    )
  }
}
