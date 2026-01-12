import { type NextRequest, NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/api/auth";

export async function POST(request: NextRequest) {
  const accessToken = request.headers.get("Authorization");
  console.log("[DEBUG] Authorization header en create-guion-narrativo:", accessToken);

  const auth = await getAuthenticatedUser(request);
  if (!auth) return new Response(JSON.stringify({ success: false, error: "No autorizado" }), { status: 401 });
  const { supabase, user } = auth;

  // Log del UID del usuario autenticado
  console.log("[DEBUG] user.id en create-guion-narrativo:", user.id);

  try {
    const body: any = await request.json();
    console.log("[API GUIÓN NARRATIVO] Body recibido:", body);

    // Paso 1: Crear video si no hay video_id
    if (!body.video_id) {
      const { title } = body;
      if (!user.id) return NextResponse.json({ success: false, error: "userId es requerido" }, { status: 400 });
      if (!title) return NextResponse.json({ success: false, error: "title es requerido" }, { status: 400 });

      const videoId = crypto.randomUUID();
      const { error } = await supabase.from("videos").insert({
        id: videoId,
        user_id: user.id,
        title,
        type: "guion_narrativo",
        status: "pending",
        url: `/api/videos/${videoId}`,
      });
      if (error) {
        console.error("[API GUIÓN NARRATIVO] Error al crear video:", error);
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
      }
      console.log("[API GUIÓN NARRATIVO] Video creado con id:", videoId);
      return NextResponse.json({ success: true, videoId });
    }

    // Paso 2: Insertar opciones si hay video_id
    const { video_id } = body;
    // Para compatibilidad, permitimos cantidad_clips en body pero el sistema ahora asume 1 por generación.
    const cantidad_clips = body.cantidad_clips ? Number(body.cantidad_clips) : 1;

    if (!video_id) return NextResponse.json({ success: false, error: "video_id es requerido" }, { status: 400 });
    if (!cantidad_clips || cantidad_clips < 1 || cantidad_clips > 7) {
      // toleramos si viene vacío (asumimos 1) pero validamos formato si viene
      return NextResponse.json({ success: false, error: "cantidad_clips debe ser un número válido (se recomienda 1)" }, { status: 400 });
    }

    // Validar seed si viene
    const rawSeed = body.seed;
    console.log("[API GUIÓN NARRATIVO] seed recibido (raw):", rawSeed);
    let validatedSeed: number | null = null;
    if (rawSeed !== undefined && rawSeed !== null) {
      const n = Number(rawSeed);
      if (Number.isInteger(n) && n >= 0 && n <= 2147483647) {
        validatedSeed = n;
      } else {
        console.warn("[API GUIÓN NARRATIVO] seed inválida, se ignorará:", rawSeed);
      }
    }

    // Determinar fuente del clip: si viene body.clips (array) usamos el primer clip,
    // si no, intentamos leer los campos del body a primer nivel (nuevo formato).
    let clipSource: any = null;
    if (Array.isArray(body.clips) && body.clips.length > 0) {
      clipSource = body.clips[0];
    } else {
      // Tomar campos directamente del body (nuevo formato: todo en primer nivel)
      clipSource = {
        personaje_principal: body.personaje_principal ?? null,
        movimientos_personaje: body.movimientos_personaje ?? null,
        escenario: body.escenario ?? null,
        angulo_camara: body.angulo_camara ?? null,
        tipo_luz: body.tipo_luz ?? null,
        efectos_sonido: body.efectos_sonido ?? null,
        guion_personaje: body.guion_personaje ?? null,
      };
    }

    // Validaciones: asegurarse de que exista Personaje principal y Guion (requeridos)
    if (!clipSource?.personaje_principal || !String(clipSource.personaje_principal).trim()) {
      return NextResponse.json({ success: false, error: "El personaje principal es requerido" }, { status: 400 });
    }
    if (!clipSource?.guion_personaje || !String(clipSource.guion_personaje).trim()) {
      return NextResponse.json({ success: false, error: "El guión del personaje es requerido" }, { status: 400 });
    }

    // Como ahora generamos 1 clip por request, concatenados serán simplemente el valor (compatibilidad)
    const personajesPrincipales = clipSource.personaje_principal;
    const movimientosPersonajes = clipSource.movimientos_personaje || "";
    const escenarios = clipSource.escenario || "";
    const angulosCamara = clipSource.angulo_camara || "";
    const guionesPersonajes = clipSource.guion_personaje;
    const tiposLuz = clipSource.tipo_luz || "";
    const efectosSonido = clipSource.efectos_sonido || "";

    // Insertar en la tabla de opciones (incluyendo seed validada)
    const { error: optionsError } = await supabase.from("video_guion_narrativo_options").insert({
      id: crypto.randomUUID(),
      video_id,
      personaje_principal: personajesPrincipales,
      movimientos_personaje: movimientosPersonajes,
      escenario: escenarios,
      angulo_camara: angulosCamara,
      cantidad_clips,
      guion_personaje: guionesPersonajes,
      con_audio: body.con_audio ?? false,
      idioma_voz: (body.con_audio && body.idioma_voz) ? body.idioma_voz : null,
      inspiracion_estetica: body.referencia_estetica || body.inspiracion_estetica || null,
      tipo_luz: tiposLuz,
      efectos_sonido: efectosSonido,
      seed: validatedSeed, // guardamos seed (puede ser null)
    });
    if (optionsError) {
      console.error("[API GUIÓN NARRATIVO] Error al crear opciones:", optionsError);
      return NextResponse.json({ success: false, error: optionsError.message }, { status: 500 });
    }
    console.log("[API GUIÓN NARRATIVO] Opciones insertadas para video:", video_id);

    // Llamar a n8n después de insertar opciones
    try {
      // Obtener el título del video si no está en el body
      let title = body.title;
      if (!title) {
        const { data: videoData, error: fetchError } = await supabase.from("videos").select("title").eq("id", video_id).single();
        if (fetchError || !videoData) {
          title = "";
        } else {
          title = videoData.title;
        }
      }

      // Preparar payload plano (campos al mismo nivel) para n8n.
      // También añadimos 'clips' como array con 1 elemento por compatibilidad (opcional).
      const n8nPayload: any = {
        video_id,
        user_id: user.id,
        title,
        ID_Assistant: "asst_6ZpJ1F0IVfs7RD83RhGHwiqk",
        cantidad_clips,
        con_audio: body.con_audio ?? false,
        ...(body.idioma_voz ? { idioma_voz: body.idioma_voz } : {}),
        ...(body.referencia_estetica || body.inspiracion_estetica ? { referencia_estetica: (body.referencia_estetica || body.inspiracion_estetica) } : {}),
        seed: validatedSeed,
        // Campos del clip a primer nivel (ya no únicamente dentro de "clips")
        personaje_principal: personajesPrincipales,
        movimientos_personaje: movimientosPersonajes || null,
        escenario: escenarios || null,
        angulo_camara: angulosCamara || null,
        tipo_luz: tiposLuz || null,
        efectos_sonido: efectosSonido || null,
        guion_personaje: guionesPersonajes,
        // Para compatibilidad con workflows existentes que esperan array, incluimos clips como array con 1 elemento:
        
        timestamp: new Date().toISOString(),
        source: "tiktok_viral_generator_guion_narrativo",
        type: "guion_narrativo",
        completion_webhook_url: null,
      };

      const n8nUrl = process.env.N8N_WEBHOOK_URL_GUION;
      if (!n8nUrl) {
        console.error("[API GUIÓN NARRATIVO] N8N_WEBHOOK_URL_GUION no está definida");
      } else {
        console.log("[API GUIÓN NARRATIVO] Enviando payload a n8n:", n8nUrl, n8nPayload);
        const n8nResponse = await fetch(n8nUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(n8nPayload),
        });
        console.log("[API GUIÓN NARRATIVO] Respuesta de n8n:", n8nResponse.status);
        if (!n8nResponse.ok) {
          const errorText = await n8nResponse.text();
          console.warn("[API GUIÓN NARRATIVO] Error al enviar a n8n:", errorText);
        } else {
          // Esperar el JSON de n8n (responde con los prompts a revisar)
          try {
            const n8nJson = await n8nResponse.json();
            // Devolver inmediatamente al frontend para human-in-the-loop
            return NextResponse.json({ success: true, videoId: video_id, reviewItems: n8nJson });
          } catch (parseErr) {
            console.warn("[API GUIÓN NARRATIVO] No se pudo parsear JSON de n8n, retornando sin reviewItems");
          }
        }
      }
    } catch (n8nError) {
      console.warn("[API GUIÓN NARRATIVO] Error al enviar a n8n (no crítico):", n8nError);
    }

    // Si no se pudo obtener respuesta JSON de n8n, retornar sin reviewItems
    return NextResponse.json({ success: true, videoId: video_id, reviewItems: null });
  } catch (error) {
    console.error("[API GUIÓN NARRATIVO] Error inesperado:", error);
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Error interno del servidor" }, { status: 500 });
  }
}
