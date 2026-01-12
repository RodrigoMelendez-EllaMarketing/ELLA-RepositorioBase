import { type NextRequest, NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/api/auth"

const VIDEO_DIRECTO_WEBHOOK_URL = "https://proyectoaiella.app.n8n.cloud/webhook/videoDirecto"

export async function POST(request: NextRequest) {
  try {
    // Obtener usuario autenticado
    const auth = await getAuthenticatedUser(request)
    if (!auth) {
      return NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 })
    }
    const { supabase, user } = auth

    // Obtener el JSON de la solicitud
    const body = await request.json()

    // Validar que tenemos los campos requeridos
    const { title, prompt, aspectRatio, resolution, generateAudio, imageUrl, imageWidth, imageHeight } = body

    if (!title || !prompt || !aspectRatio || !resolution || !generateAudio) {
      return NextResponse.json(
        { success: false, error: "Faltan campos requeridos: title, prompt, aspectRatio, resolution, generateAudio" },
        { status: 400 },
      )
    }

    if (!imageUrl) {
      return NextResponse.json({ success: false, error: "Debe proporcionar imageUrl" }, { status: 400 })
    }

    if (!VIDEO_DIRECTO_WEBHOOK_URL) {
      return NextResponse.json({ success: false, error: "Webhook de n8n no configurado" }, { status: 500 })
    }

    // Crear video en la tabla videos
    const videoId = crypto.randomUUID()
    const { error: videoError } = await supabase.from("videos").insert({
      id: videoId,
      user_id: user.id,
      title: title.toString(),
      type: "video_directo",
      status: "pending",
    })

    if (videoError) {
      console.error("[VIDEO-DIRECTO] Error al crear video:", videoError)
      return NextResponse.json({ success: false, error: videoError.message }, { status: 500 })
    }

    console.log("[VIDEO-DIRECTO] Video creado con id:", videoId)

    // Crear registro en video_directo_options
    const { error: optionsError } = await supabase.from("video_directo_options").insert({
      id: crypto.randomUUID(),
      video_id: videoId,
      prompt: prompt.toString(),
      image_url: imageUrl.toString(),
      aspect_ratio: aspectRatio.toString(),
      resolution: resolution.toString(),
      generate_audio: generateAudio === "true" || generateAudio === true,
    })

    if (optionsError) {
      console.error("[VIDEO-DIRECTO] Error al crear opciones:", optionsError)
      // Rollback: eliminar el video creado
      await supabase.from("videos").delete().eq("id", videoId)
      return NextResponse.json({ success: false, error: optionsError.message }, { status: 500 })
    }

    console.log("[VIDEO-DIRECTO] Opciones creadas para video:", videoId)

    // Preparar el payload JSON para enviar a n8n (solo URL, no archivo binario)
    const n8nPayload = {
      video_id: videoId,
      user_id: user.id,
      title: title.toString(),
      prompt: prompt.toString(),
      imageUrl: imageUrl.toString(),
      aspectRatio: aspectRatio.toString(),
      resolution: resolution.toString(),
      generateAudio: generateAudio.toString(),
      ...(imageWidth && { imageWidth: imageWidth.toString() }),
      ...(imageHeight && { imageHeight: imageHeight.toString() }),
    }

    console.log("[VIDEO-DIRECTO] Enviando datos a n8n webhook:", {
      title,
      prompt,
      aspectRatio,
      resolution,
      generateAudio,
      imageUrl,
      hasImageWidth: !!imageWidth,
      hasImageHeight: !!imageHeight,
    })

    // Enviar el JSON al webhook de n8n
    const response = await fetch(VIDEO_DIRECTO_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(n8nPayload),
    })

    if (!response.ok) {
      const errorText = await response.text().catch(() => "")
      console.error("[VIDEO-DIRECTO] Error en respuesta de n8n:", errorText)
      return NextResponse.json(
        { success: false, error: `Error al enviar al webhook de n8n: ${response.status} - ${errorText}` },
        { status: 502 },
      )
    }

    // Intentar parsear la respuesta como JSON, si falla devolver el texto
    const responseText = await response.text()
    console.log("[VIDEO-DIRECTO] Respuesta raw de n8n:", responseText.substring(0, 500))
    
    let responseData: any = null
    try {
      responseData = responseText ? JSON.parse(responseText) : null
      console.log("[VIDEO-DIRECTO] Respuesta parseada:", JSON.stringify(responseData).substring(0, 500))
    } catch (parseError) {
      console.error("[VIDEO-DIRECTO] Error parseando JSON:", parseError)
      responseData = responseText || null
    }

    // n8n devuelve un array directamente con la estructura de reviewItems
    // Ejemplo: [{ video_id, session_id, clip_index, prompt, fal_body, ... }]
    let reviewItems: any[] | null = null
    let sessionId: string | null = null

    // Si la respuesta es un array directamente, esos son los reviewItems
    if (Array.isArray(responseData) && responseData.length > 0) {
      console.log("[VIDEO-DIRECTO] Detectado array directo con", responseData.length, "elementos")
      reviewItems = responseData
      // Extraer session_id del primer item si está presente
      sessionId = responseData[0]?.session_id || null
    }
    // Si viene dentro de un objeto con la propiedad reviewItems o items
    else if (responseData && (responseData.reviewItems || responseData.items)) {
      console.log("[VIDEO-DIRECTO] Detectado objeto con reviewItems/items")
      const items = responseData.reviewItems || responseData.items
      if (Array.isArray(items) && items.length > 0) {
        reviewItems = items
        sessionId = reviewItems[0]?.session_id || null
      }
    }
    // Si la respuesta es un objeto pero no tiene reviewItems, verificar si tiene la estructura directamente
    else if (responseData && typeof responseData === 'object' && !Array.isArray(responseData)) {
      console.log("[VIDEO-DIRECTO] Respuesta es objeto, verificando estructura...")
      // Si el objeto tiene propiedades que parecen ser un reviewItem (prompt, fal_body, etc.)
      if (responseData.prompt || responseData.fal_body) {
        console.log("[VIDEO-DIRECTO] Detectado objeto único con estructura de reviewItem, convirtiendo a array")
        reviewItems = [responseData]
        sessionId = responseData.session_id || null
      }
    }

    console.log("[VIDEO-DIRECTO] Respuesta de n8n procesada:", {
      hasReviewItems: !!reviewItems,
      reviewItemsCount: Array.isArray(reviewItems) ? reviewItems.length : 0,
      videoId,
      sessionId,
      isArrayResponse: Array.isArray(responseData),
      responseDataType: typeof responseData,
    })

    // Devolver la respuesta con reviewItems si están presentes
    // Usar el videoId que creamos en la base de datos, no el que viene de n8n
    return NextResponse.json({
      success: true,
      data: {
        reviewItems: reviewItems || null,
        videoId: videoId, // Usar el videoId creado en la BD
        sessionId: sessionId || null,
      },
    })
  } catch (error) {
    console.error("[VIDEO-DIRECTO] Error procesando solicitud:", error)
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Error al procesar la solicitud" },
      { status: 500 },
    )
  }
}
