import { type NextRequest, NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/api/auth";

export async function POST(request: NextRequest) {
  const accessToken = request.headers.get("Authorization");
  console.log("[DEBUG] Authorization header en submit-review-general:", accessToken);
  const auth = await getAuthenticatedUser(request);
  if (!auth) return new Response(JSON.stringify({ success: false, error: "No autorizado" }), { status: 401 });
  const { supabase, user } = auth;

  console.log("[DEBUG] user.id en submit-review-general:", user.id);

  try {
    const body = await request.json();
    const { video_id, user_id, title, items } = body;

    console.log("[API SUBMIT REVIEW GENERAL] Body recibido:", body);

    if (!video_id || !user_id || !items) {
      return NextResponse.json({ success: false, error: "Faltan datos requeridos" }, { status: 400 });
    }

    // Validar que el video pertenece al usuario
    const { data: videoData, error: videoError } = await supabase
      .from("videos")
      .select("id, user_id")
      .eq("id", video_id)
      .eq("user_id", user_id)
      .single();

    if (videoError || !videoData) {
      console.error("[API SUBMIT REVIEW GENERAL] Video no encontrado o no autorizado:", videoError);
      return NextResponse.json({ success: false, error: "Video no encontrado o no autorizado" }, { status: 404 });
    }

    // Preparar el payload para n8n con los items editados
    const n8nPayload = {
      video_id,
      user_id,
      title: title || "",
      type: "general",
      source: "tiktok_viral_generator_general_review",
      timestamp: new Date().toISOString(),
      reviewed_items: items, // Los prompts editados por el usuario
      completion_webhook_url: null,
    };

    // CAMBIO: Usar el nuevo webhook específico para respuestas aprobadas
    const n8nUrl = "https://proyectoaiella.app.n8n.cloud/webhook/Video_General_Resp";
    
    console.log("[API SUBMIT REVIEW GENERAL] Enviando payload a n8n:", n8nUrl, n8nPayload);
    const n8nResponse = await fetch(n8nUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(n8nPayload),
    });

    console.log("[API SUBMIT REVIEW GENERAL] Respuesta de n8n:", n8nResponse.status);
    if (!n8nResponse.ok) {
      const errorText = await n8nResponse.text();
      console.error("[API SUBMIT REVIEW GENERAL] Error al enviar a n8n:", errorText);
      return NextResponse.json({ success: false, error: "Error al procesar la revisión" }, { status: 500 });
    }

    // Actualizar el estado del video a "processing" después de la aprobación
    const { error: updateError } = await supabase
      .from("videos")
      .update({ 
        status: "processing",
        updated_at: new Date().toISOString()
      })
      .eq("id", video_id);

    if (updateError) {
      console.warn("[API SUBMIT REVIEW GENERAL] Error al actualizar estado del video:", updateError);
    }

    return NextResponse.json({ success: true, message: "Revisión enviada exitosamente" });
  } catch (error) {
    console.error("[API SUBMIT REVIEW GENERAL] Error inesperado:", error);
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : "Error interno del servidor"
    }, { status: 500 });
  }
}
