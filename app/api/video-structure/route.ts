import { NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { VideoStructureService } from "@/lib/services/video-structure-service"
import { getAuthenticatedUser } from "@/lib/api/auth";

export async function POST(request: Request) {
  const auth = await getAuthenticatedUser(request);
  if (!auth) return new Response(JSON.stringify({ success: false, error: "No autorizado" }), { status: 401 });
  const { supabase, user } = auth;

  const body = await request.json();
  const { videoData, clips, originalVideoId } = body;

  if (!videoData || !videoData.title) {
    return NextResponse.json({ success: false, error: "Se requiere al menos el título del video" }, { status: 400 })
  }

  // Create video structure
  const result = await VideoStructureService.createVideoStructureFromExistingVideo(
    originalVideoId || null,
    user.id,
    videoData,
    clips || [],
  )

  if (!result.success) {
    return NextResponse.json({ success: false, error: result.error }, { status: 500 })
  }

  return NextResponse.json({ success: true, videoId: result.videoId })
}

export async function GET(request: Request) {
  try {
    // Get Supabase client
    const supabase = createServerSupabaseClient()

    // Check authentication
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session) {
      return NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 })
    }

    // Get video ID from query params
    const { searchParams } = new URL(request.url)
    const videoId = searchParams.get("videoId")

    if (!videoId) {
      return NextResponse.json({ success: false, error: "Se requiere el ID del video" }, { status: 400 })
    }

    // Get video structure
    const result = await VideoStructureService.getCompleteVideoStructure(videoId)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      video: result.video,
      clips: result.clips,
    })
  } catch (error: any) {
    console.error("Error en la API de estructura de video:", error)
    return NextResponse.json({ success: false, error: error.message || "Error interno del servidor" }, { status: 500 })
  }
}
