import { NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/api/auth"

export async function POST(request: Request) {
  const auth = await getAuthenticatedUser(request)
  if (!auth) {
    return NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 })
  }

  const { supabase: supabaseClient, user } = auth

  try {
    const body = await request.json()
    const { title } = body

    if (!title || !user.id) {
      return NextResponse.json(
        { success: false, error: "Faltan datos requeridos" },
        { status: 400 },
      )
    }

    const videoId = crypto.randomUUID()

    // Crear el video en la tabla videos
    const videoInsertData = {
      id: videoId,
      user_id: user.id,
      title: title,
      url: null,
      type: "guion_narrativo",
      status: "processing",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    console.log("[CREATE-CONTINUIDAD-GUION-NARRATIVO-VIDEO] Insertando video:", videoInsertData)

    const { error: videoError } = await supabaseClient.from("videos").insert(videoInsertData)

    if (videoError) {
      console.error("[CREATE-CONTINUIDAD-GUION-NARRATIVO-VIDEO] Error al insertar video:", videoError)
      return NextResponse.json(
        { success: false, error: videoError.message },
        { status: 500 },
      )
    }

    // Crear registro básico en video_guion_narrativo_options
    // Para continuidad, solo necesitamos los campos mínimos
    const optionsInsertData = {
      id: crypto.randomUUID(),
      video_id: videoId,
      personaje_principal: "Continuidad",
      guion_personaje: "Continuidad de video",
      movimientos_personaje: null,
      escenario: null,
      angulo_camara: null,
      con_audio: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    console.log("[CREATE-CONTINUIDAD-GUION-NARRATIVO-VIDEO] Insertando opciones:", optionsInsertData)

    const { error: optionsError } = await supabaseClient
      .from("video_guion_narrativo_options")
      .insert(optionsInsertData)

    if (optionsError) {
      console.error("[CREATE-CONTINUIDAD-GUION-NARRATIVO-VIDEO] Error al insertar opciones:", optionsError)
      // Rollback: eliminar el video si falló la inserción de opciones
      await supabaseClient.from("videos").delete().eq("id", videoId)
      return NextResponse.json(
        { success: false, error: optionsError.message },
        { status: 500 },
      )
    }

    console.log("[CREATE-CONTINUIDAD-GUION-NARRATIVO-VIDEO] Video de continuidad creado exitosamente:", videoId)

    return NextResponse.json({
      success: true,
      videoId: videoId,
      userId: user.id,
    })
  } catch (error) {
    console.error("[CREATE-CONTINUIDAD-GUION-NARRATIVO-VIDEO] Error inesperado:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Error inesperado al crear el video de continuidad",
      },
      { status: 500 },
    )
  }
}
