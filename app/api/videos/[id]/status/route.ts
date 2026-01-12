import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const videoId = params.id
    const supabase = createClient()

    console.log("Verificando estado del video:", videoId)

    // Obtener el video actualizado con toda la información
    const { data: video, error } = await supabase.from("videos").select("*").eq("id", videoId).single()

    if (error) {
      console.error("Error fetching video:", error)
      return NextResponse.json(
        {
          success: false,
          error: "Video not found",
        },
        { status: 404 },
      )
    }

    console.log("Estado actual del video:", {
      id: video.id,
      status: video.status,
      url: video.url,
      updated_at: video.updated_at,
    })

    // Obtener archivos asociados si el video está listo
    let files = []
    if (video.status === "ready") {
      const { data: videoFiles, error: filesError } = await supabase
        .from("files")
        .select("*")
        .eq("video_id", videoId)
        .order("created_at", { ascending: false })

      if (!filesError && videoFiles) {
        files = videoFiles
      }
    }

    return NextResponse.json({
      success: true,
      video: {
        id: video.id,
        status: video.status,
        url: video.url,
        title: video.title,
        type: video.type,
        created_at: video.created_at,
        updated_at: video.updated_at,
      },
      files: files,
      isReady: video.status === "ready",
      hasValidUrl: !!(video.url && video.url !== "null" && video.url.length > 0),
    })
  } catch (error: any) {
    console.error("Error checking video status:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}

// Endpoint para forzar actualización manual (útil para testing)
export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const videoId = params.id
    const body = await request.json()
    const { status, url } = body

    const supabase = createClient()

    const updateData: any = {
      updated_at: new Date().toISOString(),
    }

    if (status) updateData.status = status
    if (url) updateData.url = url

    const { error } = await supabase.from("videos").update(updateData).eq("id", videoId)

    if (error) {
      console.error("Error updating video:", error)
      return NextResponse.json({ success: false, error: "Error updating video" }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: "Video updated successfully",
    })
  } catch (error: any) {
    console.error("Error updating video:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
