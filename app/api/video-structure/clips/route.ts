import { NextResponse } from "next/server"
import { createServerSupabaseClient } from "@/lib/supabase/server"
import { VideoStructureService } from "@/lib/services/video-structure-service"

export async function POST(request: Request) {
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

    // Get request body
    const body = await request.json()
    const { videoId, clipData } = body

    if (!videoId || !clipData || !clipData.clip_number) {
      return NextResponse.json(
        { success: false, error: "Se requiere el ID del video y el número de clip" },
        { status: 400 },
      )
    }

    // Create clip
    const result = await VideoStructureService.createClip({
      video_id: videoId,
      clip_number: clipData.clip_number,
      tiempo: clipData.tiempo,
      descripcion_visual: clipData.descripcion_visual,
      disrupcion_aplicada: clipData.disrupcion_aplicada,
    })

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 })
    }

    // Create related elements if provided
    const clipId = result.clipId!
    let guionId, instruccionId, musicaId

    if (clipData.guion) {
      const guionResult = await VideoStructureService.createGuion({
        clip_id: clipId,
        texto: clipData.guion.texto,
      })
      if (guionResult.success) {
        guionId = guionResult.guionId
      }
    }

    if (clipData.instruccion_visual) {
      const instruccionResult = await VideoStructureService.createInstruccionVisual({
        clip_id: clipId,
        paleta: clipData.instruccion_visual.paleta,
        emocion: clipData.instruccion_visual.emocion,
        estilo: clipData.instruccion_visual.estilo,
        encuadre: clipData.instruccion_visual.encuadre,
      })
      if (instruccionResult.success) {
        instruccionId = instruccionResult.instruccionId
      }
    }

    if (clipData.musica_sfx) {
      const musicaResult = await VideoStructureService.createMusicaSfx({
        clip_id: clipId,
        musica: clipData.musica_sfx.musica,
        sfx: clipData.musica_sfx.sfx,
      })
      if (musicaResult.success) {
        musicaId = musicaResult.musicaId
      }
    }

    // Create textos_pantalla if provided
    const textosIds = []
    if (clipData.textos_pantalla && clipData.textos_pantalla.length > 0) {
      for (const texto of clipData.textos_pantalla) {
        const textoResult = await VideoStructureService.createTextoPantalla({
          clip_id: clipId,
          texto: texto.texto,
        })
        if (textoResult.success) {
          textosIds.push(textoResult.textoId)
        }
      }
    }

    // Create prompts_imagen if provided
    const promptsImagenIds = []
    if (clipData.prompts_imagen && clipData.prompts_imagen.length > 0) {
      for (const prompt of clipData.prompts_imagen) {
        const promptResult = await VideoStructureService.createPromptImagen({
          clip_id: clipId,
          prompt_text: prompt.prompt_text,
        })
        if (promptResult.success) {
          promptsImagenIds.push(promptResult.promptId)
        }
      }
    }

    // Create prompts_video if provided
    const promptsVideoIds = []
    if (clipData.prompts_video && clipData.prompts_video.length > 0) {
      for (const prompt of clipData.prompts_video) {
        const promptResult = await VideoStructureService.createPromptVideo({
          clip_id: clipId,
          subject: prompt.subject,
          action: prompt.action,
          environment: prompt.environment,
          lighting: prompt.lighting,
          camera: prompt.camera,
          style: prompt.style,
          effects: prompt.effects,
        })
        if (promptResult.success) {
          promptsVideoIds.push(promptResult.promptId)
        }
      }
    }

    return NextResponse.json({
      success: true,
      clipId,
      guionId,
      instruccionId,
      musicaId,
      textosIds,
      promptsImagenIds,
      promptsVideoIds,
    })
  } catch (error: any) {
    console.error("Error en la API de clips:", error)
    return NextResponse.json({ success: false, error: error.message || "Error interno del servidor" }, { status: 500 })
  }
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

    // Get clips
    const result = await VideoStructureService.getClipsByVideoId(videoId)

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      clips: result.clips,
    })
  } catch (error: any) {
    console.error("Error en la API de clips:", error)
    return NextResponse.json({ success: false, error: error.message || "Error interno del servidor" }, { status: 500 })
  }
}
