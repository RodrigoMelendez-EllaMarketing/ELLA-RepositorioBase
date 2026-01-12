import { NextResponse } from "next/server"
import { VideoAIService, type VideoGenerationPrompt } from "@/lib/services/video-ai-service"
import { getAuthenticatedUser } from "@/lib/api/auth";

export async function POST(request: Request) {
  const auth = await getAuthenticatedUser(request);
  if (!auth) return new Response(JSON.stringify({ success: false, error: "No autorizado" }), { status: 401 });
  const { supabase, user } = auth;

  const body = await request.json();
  const { prompt } = body;

  if (!prompt || !prompt.prompt) {
    return NextResponse.json({ error: "Se requiere un prompt para generar el video" }, { status: 400 })
  }

  // Llamamos al servicio de generación de video
  const result = await VideoAIService.generateVideo(prompt)

  return NextResponse.json({ success: true, video: result })
}
