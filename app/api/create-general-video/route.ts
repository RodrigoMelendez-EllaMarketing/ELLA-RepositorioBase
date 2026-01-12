import { type NextRequest, NextResponse } from "next/server"
import { createGeneralVideo } from "@/lib/services/video-service"
import { getAuthenticatedUser } from "@/lib/api/auth";

export async function POST(request: Request) {
  const accessToken = request.headers.get("Authorization");
  console.log("[DEBUG] Authorization header en create-general-video:", accessToken);
  const auth = await getAuthenticatedUser(request);
  if (!auth) return new Response(JSON.stringify({ success: false, error: "No autorizado" }), { status: 401 });
  const { supabase, user } = auth;

  // Log del UID del usuario autenticado
  console.log("[DEBUG] user.id en create-general-video:", user.id);

  const body = await request.json();
  const { title, options } = body;

  // Log para depuración
  console.log("[DEBUG] user.id en create-general-video:", user?.id);
  console.log("[DEBUG] Datos a insertar en videos:", {
    user_id: user.id,
    title,
    url: null,
    type: "general",
    status: "processing",
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  // Validar datos requeridos
  if (!user.id || !title || !options) {
    return NextResponse.json({ success: false, error: "Faltan datos requeridos" }, { status: 400 })
  }

  // Procesar los campos custom (cuando se selecciona "otro")
  const processedOptions = {
    titulo: options.titulo || "",
    contexto_entorno: options.contexto_entorno || "",
    cantidad_clips:
      options.cantidad_clips === "otro" ? options.cantidad_clips_custom || "" : options.cantidad_clips || "",
    incluir_dialogos: Boolean(options.incluir_dialogos),
    duracion_total: options.duracion_total ? String(options.duracion_total).trim() : null,
    estilo_visual:
      options.estilo_visual === "otro" ? options.estilo_visual_custom || "" : options.estilo_visual || "",
    iluminacion:
      options.iluminacion === "otro" ? options.iluminacion_custom || "" : options.iluminacion || "",
    tipo_de_toma:
      options.tipo_de_toma === "otro" ? options.tipo_de_toma_custom || "" : options.tipo_de_toma || "",
    efectos_sonido:
      options.efectos_sonido === "otro" ? options.efectos_sonido_custom || "" : options.efectos_sonido || "",
    personaje_principal: options.personaje_principal || "",
    movimientos_personaje: options.movimientos_personaje || "",
    movimiento_de_camara: 
      options.movimiento_de_camara === "otro" ? options.movimiento_de_camara_custom || "" : options.movimiento_de_camara || "",
    seed:
      options.seed !== undefined && options.seed !== null
        ? Number(options.seed)
        : null,
  }

  console.log("Creando video general con opciones procesadas:", processedOptions)

  // Validar campos requeridos después del procesamiento
  const requiredFields = [
    "titulo",
    "contexto_entorno",
    "cantidad_clips",
    "estilo_visual",
    "iluminacion",
    "tipo_de_toma",
    "personaje_principal",
    "movimientos_personaje",
    "movimiento_de_camara",
    "seed",
  ]

  for (const field of requiredFields) {
    if (!processedOptions[field as keyof typeof processedOptions]) {
      return NextResponse.json(
        {
          success: false,
          error: `Campo requerido faltante: ${field}`,
        },
        { status: 400 },
      )
    }
  }

  // Crear el video usando el servicio, pasando el supabase autenticado
  const result = await createGeneralVideo(user.id, title, processedOptions, supabase)

  if (!result.success) {
    return NextResponse.json({ success: false, error: result.error }, { status: 500 })
  }

  const videoId = result.videoId;

  // Llamar a n8n después de crear el video
  try {
    const n8nUrl = process.env.N8N_WEBHOOK_URL_GENERAL;
    if (!n8nUrl) {
      console.error("[API GENERAL VIDEO] N8N_WEBHOOK_URL_GENERAL no está definida");
    } else {
      // Preparar el payload para n8n
      const n8nPayload = {
        video_id: videoId,
        user_id: user.id,
        title: title,
        ID_Assistant: "asst_vUuOC5HgOmsMnU1c9Wj3cKYV",
        ...processedOptions,
        timestamp: new Date().toISOString(),
        source: "tiktok_viral_generator_general",
        type: "general",
        completion_webhook_url: null,
      };

      console.log("[API GENERAL VIDEO] Enviando payload a n8n:", n8nUrl, n8nPayload);
      const n8nResponse = await fetch(n8nUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(n8nPayload),
      });
      console.log("[API GENERAL VIDEO] Respuesta de n8n:", n8nResponse.status);
      if (!n8nResponse.ok) {
        const errorText = await n8nResponse.text();
        console.warn("[API GENERAL VIDEO] Error al enviar a n8n:", errorText);
      } else {
        // Esperar el JSON de n8n (responde con los prompts a revisar)
        try {
          const n8nJson = await n8nResponse.json();
          console.log("[API GENERAL VIDEO] JSON recibido de n8n:", JSON.stringify(n8nJson, null, 2));
          console.log("[API GENERAL VIDEO] Tipo de n8nJson:", typeof n8nJson);
          console.log("[API GENERAL VIDEO] Es array:", Array.isArray(n8nJson));
          console.log("[API GENERAL VIDEO] Longitud si es array:", Array.isArray(n8nJson) ? n8nJson.length : "N/A");
          
          // Devolver inmediatamente al frontend para human-in-the-loop
          console.log("[API GENERAL VIDEO] Enviando al frontend:", { success: true, videoId: videoId, reviewItems: n8nJson });
          return NextResponse.json({ success: true, videoId: videoId, reviewItems: n8nJson });
        } catch (parseErr) {
          console.warn("[API GENERAL VIDEO] No se pudo parsear JSON de n8n, retornando sin reviewItems");
        }
      }
    }
  } catch (n8nError) {
    console.warn("[API GENERAL VIDEO] Error al enviar a n8n (no crítico):", n8nError);
  }

  // Si no se pudo obtener respuesta JSON de n8n, retornar sin reviewItems
  return NextResponse.json({ success: true, videoId: videoId, reviewItems: null });
}
