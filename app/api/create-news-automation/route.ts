import { type NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/api/auth";

export async function POST(request: NextRequest) {
  const auth = await getAuthenticatedUser(request);
  if (!auth) return new Response(JSON.stringify({ success: false, error: "No autorizado" }), { status: 401 });
  const { supabase, user } = auth;
  
  // Log del UID del usuario autenticado
  console.log("[DEBUG] user.id en create-news-automation:", user.id);

  try {
    const body: any = await request.json();
    // Paso 1: Crear video si no hay video_id
    if (!body.video_id) {
      const videoId = crypto.randomUUID();
      const { error } = await supabase.from("videos").insert({
        id: videoId,
        user_id: user.id,
        type: "noticias",
        status: "pending",
        url: `/api/videos/${videoId}`,
        title: "Automatización de Noticias"
      });
      if (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      }
      return NextResponse.json({ success: true, videoId });
    }

    // Paso 2: Insertar opciones si hay video_id
    const {
      video_id,
      tema_nota,
      formato_salida,
      tono,
      emocion_predominante,
      enfoque_editorial,
      audiencia,
      longitud_nota,
      cta,
      hashtags_forzados,
      idioma,
      revision_humana,
      opinion
    } = body;
    if (!video_id) return NextResponse.json({ success: false, error: "video_id es requerido" }, { status: 400 });
    // Validaciones mínimas
    if (!tema_nota || !formato_salida || !tono || !emocion_predominante || !enfoque_editorial || !audiencia || !longitud_nota || !idioma) {
      return NextResponse.json({ success: false, error: "Faltan campos requeridos" }, { status: 400 });
    }
    const { error: optionsError } = await supabase.from("video_noticias_options").insert({
      id: crypto.randomUUID(),
      video_id,
      tema_nota,
      formato_salida,
      tono,
      emocion_predominante,
      enfoque_editorial,
      audiencia,
      longitud_nota,
      cta,
      hashtags_forzados,
      idioma,
      revision_humana,
      opinion,
    });
    if (optionsError) {
      return NextResponse.json({ success: false, error: optionsError.message }, { status: 500 });
    }

    // No enviar a n8n aquí, se hará desde /api/n8n/news-automation que espera la respuesta
    return NextResponse.json({ success: true, videoId: video_id });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Error interno del servidor" }, { status: 500 });
  }
}
