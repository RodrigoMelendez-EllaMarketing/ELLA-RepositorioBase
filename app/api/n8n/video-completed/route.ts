import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    console.log("Webhook de video completado recibido")

    const body = await request.json()
    console.log("Datos del webhook:", JSON.stringify(body, null, 2))

    // Extraer datos del webhook de n8n
    const {
      video_id,
      user_id,
      video_url,
      status = "ready",
      execution_id,
      workflow_id,
      file_name,
      file_size,
      duration,
      thumbnail_url,
    } = body

    if (!video_id) {
      console.error("video_id es requerido")
      return NextResponse.json({ success: false, error: "video_id es requerido" }, { status: 400 })
    }

    if (!video_url) {
      console.error("video_url es requerido")
      return NextResponse.json({ success: false, error: "video_url es requerido" }, { status: 400 })
    }

    const supabase = createClient()

    // Verificar que el video existe
    const { data: existingVideo, error: fetchError } = await supabase
      .from("videos")
      .select("*")
      .eq("id", video_id)
      .single()

    if (fetchError || !existingVideo) {
      console.error("Video no encontrado:", fetchError)
      return NextResponse.json({ success: false, error: "Video no encontrado" }, { status: 404 })
    }

    console.log("Video encontrado:", existingVideo)

    // Actualizar el video con la URL y estado "ready"
    const updateData = {
      status: "ready",
      url: video_url,
      updated_at: new Date().toISOString(),
    }

    const { error: updateError } = await supabase.from("videos").update(updateData).eq("id", video_id)

    if (updateError) {
      console.error("Error al actualizar video:", updateError)
      return NextResponse.json({ success: false, error: "Error al actualizar video" }, { status: 500 })
    }

    console.log("Video actualizado exitosamente:", video_id)

    // Opcional: Guardar información adicional del archivo si se proporciona
    if (file_name || file_size) {
      const fileData = {
        id: crypto.randomUUID(),
        video_id: video_id,
        name: file_name || `video_${video_id}.mp4`,
        url: video_url,
        type: "video/mp4",
        size: file_size || null,
        created_at: new Date().toISOString(),
      }

      const { error: fileError } = await supabase.from("files").insert(fileData)

      if (fileError) {
        console.warn("Error al guardar archivo (no crítico):", fileError)
      } else {
        console.log("Archivo guardado exitosamente")
      }
    }

    // Opcional: Actualizar información adicional en las opciones del video
    if (duration || thumbnail_url) {
      try {
        if (existingVideo.type === "general") {
          const updateOptions: any = {}
          if (duration) updateOptions.duration = duration

          const { error: optionsError } = await supabase
            .from("video_general_options")
            .update(updateOptions)
            .eq("video_id", video_id)

          if (optionsError) {
            console.warn("Error al actualizar opciones (no crítico):", optionsError)
          }
        }
      } catch (optionsError) {
        console.warn("Error al actualizar opciones del video:", optionsError)
      }
    }

    return NextResponse.json({
      success: true,
      message: "Video actualizado exitosamente",
      video_id: video_id,
      status: "ready",
      url: video_url,
    })
  } catch (error: any) {
    console.error("Error en webhook de video completado:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Error interno del servidor",
        details: error.message,
      },
      { status: 500 },
    )
  }
}

// Permitir GET para verificar que el endpoint funciona
export async function GET() {
  return NextResponse.json({
    message: "Webhook de video completado funcionando",
    timestamp: new Date().toISOString(),
  })
}
