import { getSupabaseClient } from "@/lib/supabase/client"
// Using native crypto.randomUUID() instead of uuidv4()

export interface VideoStructure {
  id: string
  title: string
  topic?: string
  hook?: string
  format?: string
  duration?: string
  keywords?: string
  restricted_words?: string
  banned_topics?: string
  typography?: string
  music_source?: string
  b_roll_source?: string[]
  sound_effects_source?: string
  ai_voice_over?: boolean
  subtitles?: boolean
  b_roll?: boolean
  sources?: string
  created_at?: string
  user_id?: string
  original_video_id?: string
}

export interface Clip {
  id: string
  video_id: string
  clip_number: number
  tiempo?: string
  descripcion_visual?: string
  disrupcion_aplicada?: string
  created_at?: string
}

export interface Guion {
  id: string
  clip_id: string
  texto: string
  created_at?: string
}

export interface InstruccionVisual {
  id: string
  clip_id: string
  paleta?: string
  emocion?: string
  estilo?: string
  encuadre?: string
  created_at?: string
}

export interface TextoPantalla {
  id: string
  clip_id: string
  texto: string
  created_at?: string
}

export interface MusicaSfx {
  id: string
  clip_id: string
  musica?: string
  sfx?: string
  created_at?: string
}

export interface PromptImagen {
  id: string
  clip_id: string
  prompt_text: string
  created_at?: string
}

export interface PromptVideo {
  id: string
  clip_id: string
  subject?: string
  action?: string
  environment?: string
  lighting?: string
  camera?: string
  style?: string
  effects?: string
  created_at?: string
}

export class VideoStructureService {
  /**
   * Crea una nueva estructura de video
   */
  static async createVideoStructure(
    videoData: Omit<VideoStructure, "id" | "created_at">,
  ): Promise<{ success: boolean; videoId?: string; error?: string }> {
    try {
      console.log("Creando estructura de video:", videoData)

      const supabase = getSupabaseClient()
      const videoId = crypto.randomUUID()

      const { error } = await supabase.from("videos_structure").insert({
        id: videoId,
        ...videoData,
        created_at: new Date().toISOString(),
      })

      if (error) {
        console.error("Error al crear estructura de video:", error)
        return { success: false, error: error.message }
      }

      console.log("Estructura de video creada con éxito. ID:", videoId)
      return { success: true, videoId }
    } catch (error: any) {
      console.error("Error inesperado al crear estructura de video:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }

  /**
   * Obtiene una estructura de video por su ID
   */
  static async getVideoStructureById(
    videoId: string,
  ): Promise<{ success: boolean; video?: VideoStructure; error?: string }> {
    try {
      console.log("Obteniendo estructura de video. ID:", videoId)

      const supabase = getSupabaseClient()

      const { data, error } = await supabase.from("videos_structure").select("*").eq("id", videoId).single()

      if (error) {
        console.error("Error al obtener estructura de video:", error)
        return { success: false, error: error.message }
      }

      console.log("Estructura de video obtenida con éxito")
      return { success: true, video: data as VideoStructure }
    } catch (error: any) {
      console.error("Error inesperado al obtener estructura de video:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }

  /**
   * Crea un nuevo clip para un video
   */
  static async createClip(
    clipData: Omit<Clip, "id" | "created_at">,
  ): Promise<{ success: boolean; clipId?: string; error?: string }> {
    try {
      console.log("Creando clip:", clipData)

      const supabase = getSupabaseClient()
      const clipId = crypto.randomUUID()

      const { error } = await supabase.from("clips").insert({
        id: clipId,
        ...clipData,
        created_at: new Date().toISOString(),
      })

      if (error) {
        console.error("Error al crear clip:", error)
        return { success: false, error: error.message }
      }

      console.log("Clip creado con éxito. ID:", clipId)
      return { success: true, clipId }
    } catch (error: any) {
      console.error("Error inesperado al crear clip:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }

  /**
   * Obtiene todos los clips de un video
   */
  static async getClipsByVideoId(videoId: string): Promise<{ success: boolean; clips?: Clip[]; error?: string }> {
    try {
      console.log("Obteniendo clips para el video:", videoId)

      const supabase = getSupabaseClient()

      const { data, error } = await supabase
        .from("clips")
        .select("*")
        .eq("video_id", videoId)
        .order("clip_number", { ascending: true })

      if (error) {
        console.error("Error al obtener clips:", error)
        return { success: false, error: error.message }
      }

      console.log(`Se encontraron ${data.length} clips`)
      return { success: true, clips: data as Clip[] }
    } catch (error: any) {
      console.error("Error inesperado al obtener clips:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }

  /**
   * Crea un nuevo guion para un clip
   */
  static async createGuion(
    guionData: Omit<Guion, "id" | "created_at">,
  ): Promise<{ success: boolean; guionId?: string; error?: string }> {
    try {
      console.log("Creando guion:", guionData)

      const supabase = getSupabaseClient()
      const guionId = crypto.randomUUID()

      const { error } = await supabase.from("guiones").insert({
        id: guionId,
        ...guionData,
        created_at: new Date().toISOString(),
      })

      if (error) {
        console.error("Error al crear guion:", error)
        return { success: false, error: error.message }
      }

      console.log("Guion creado con éxito. ID:", guionId)
      return { success: true, guionId }
    } catch (error: any) {
      console.error("Error inesperado al crear guion:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }

  /**
   * Obtiene el guion de un clip
   */
  static async getGuionByClipId(clipId: string): Promise<{ success: boolean; guion?: Guion; error?: string }> {
    try {
      console.log("Obteniendo guion para el clip:", clipId)

      const supabase = getSupabaseClient()

      const { data, error } = await supabase.from("guiones").select("*").eq("clip_id", clipId).single()

      if (error) {
        console.error("Error al obtener guion:", error)
        return { success: false, error: error.message }
      }

      console.log("Guion obtenido con éxito")
      return { success: true, guion: data as Guion }
    } catch (error: any) {
      console.error("Error inesperado al obtener guion:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }

  /**
   * Crea una nueva instrucción visual para un clip
   */
  static async createInstruccionVisual(
    instruccionData: Omit<InstruccionVisual, "id" | "created_at">,
  ): Promise<{ success: boolean; instruccionId?: string; error?: string }> {
    try {
      console.log("Creando instrucción visual:", instruccionData)

      const supabase = getSupabaseClient()
      const instruccionId = crypto.randomUUID()

      const { error } = await supabase.from("instrucciones_visuales").insert({
        id: instruccionId,
        ...instruccionData,
        created_at: new Date().toISOString(),
      })

      if (error) {
        console.error("Error al crear instrucción visual:", error)
        return { success: false, error: error.message }
      }

      console.log("Instrucción visual creada con éxito. ID:", instruccionId)
      return { success: true, instruccionId }
    } catch (error: any) {
      console.error("Error inesperado al crear instrucción visual:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }

  /**
   * Obtiene la instrucción visual de un clip
   */
  static async getInstruccionVisualByClipId(
    clipId: string,
  ): Promise<{ success: boolean; instruccion?: InstruccionVisual; error?: string }> {
    try {
      console.log("Obteniendo instrucción visual para el clip:", clipId)

      const supabase = getSupabaseClient()

      const { data, error } = await supabase.from("instrucciones_visuales").select("*").eq("clip_id", clipId).single()

      if (error) {
        console.error("Error al obtener instrucción visual:", error)
        return { success: false, error: error.message }
      }

      console.log("Instrucción visual obtenida con éxito")
      return { success: true, instruccion: data as InstruccionVisual }
    } catch (error: any) {
      console.error("Error inesperado al obtener instrucción visual:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }

  /**
   * Crea un nuevo texto en pantalla para un clip
   */
  static async createTextoPantalla(
    textoData: Omit<TextoPantalla, "id" | "created_at">,
  ): Promise<{ success: boolean; textoId?: string; error?: string }> {
    try {
      console.log("Creando texto en pantalla:", textoData)

      const supabase = getSupabaseClient()
      const textoId = crypto.randomUUID()

      const { error } = await supabase.from("textos_pantalla").insert({
        id: textoId,
        ...textoData,
        created_at: new Date().toISOString(),
      })

      if (error) {
        console.error("Error al crear texto en pantalla:", error)
        return { success: false, error: error.message }
      }

      console.log("Texto en pantalla creado con éxito. ID:", textoId)
      return { success: true, textoId }
    } catch (error: any) {
      console.error("Error inesperado al crear texto en pantalla:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }

  /**
   * Obtiene los textos en pantalla de un clip
   */
  static async getTextosPantallaByClipId(
    clipId: string,
  ): Promise<{ success: boolean; textos?: TextoPantalla[]; error?: string }> {
    try {
      console.log("Obteniendo textos en pantalla para el clip:", clipId)

      const supabase = getSupabaseClient()

      const { data, error } = await supabase.from("textos_pantalla").select("*").eq("clip_id", clipId)

      if (error) {
        console.error("Error al obtener textos en pantalla:", error)
        return { success: false, error: error.message }
      }

      console.log(`Se encontraron ${data.length} textos en pantalla`)
      return { success: true, textos: data as TextoPantalla[] }
    } catch (error: any) {
      console.error("Error inesperado al obtener textos en pantalla:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }

  /**
   * Crea una nueva configuración de música y SFX para un clip
   */
  static async createMusicaSfx(
    musicaData: Omit<MusicaSfx, "id" | "created_at">,
  ): Promise<{ success: boolean; musicaId?: string; error?: string }> {
    try {
      console.log("Creando configuración de música y SFX:", musicaData)

      const supabase = getSupabaseClient()
      const musicaId = crypto.randomUUID()

      const { error } = await supabase.from("musica_sfx").insert({
        id: musicaId,
        ...musicaData,
        created_at: new Date().toISOString(),
      })

      if (error) {
        console.error("Error al crear configuración de música y SFX:", error)
        return { success: false, error: error.message }
      }

      console.log("Configuración de música y SFX creada con éxito. ID:", musicaId)
      return { success: true, musicaId }
    } catch (error: any) {
      console.error("Error inesperado al crear configuración de música y SFX:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }

  /**
   * Obtiene la configuración de música y SFX de un clip
   */
  static async getMusicaSfxByClipId(clipId: string): Promise<{ success: boolean; musica?: MusicaSfx; error?: string }> {
    try {
      console.log("Obteniendo configuración de música y SFX para el clip:", clipId)

      const supabase = getSupabaseClient()

      const { data, error } = await supabase.from("musica_sfx").select("*").eq("clip_id", clipId).single()

      if (error) {
        console.error("Error al obtener configuración de música y SFX:", error)
        return { success: false, error: error.message }
      }

      console.log("Configuración de música y SFX obtenida con éxito")
      return { success: true, musica: data as MusicaSfx }
    } catch (error: any) {
      console.error("Error inesperado al obtener configuración de música y SFX:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }

  /**
   * Crea un nuevo prompt de imagen para un clip
   */
  static async createPromptImagen(
    promptData: Omit<PromptImagen, "id" | "created_at">,
  ): Promise<{ success: boolean; promptId?: string; error?: string }> {
    try {
      console.log("Creando prompt de imagen:", promptData)

      const supabase = getSupabaseClient()
      const promptId = crypto.randomUUID()

      const { error } = await supabase.from("prompts_imagenes").insert({
        id: promptId,
        ...promptData,
        created_at: new Date().toISOString(),
      })

      if (error) {
        console.error("Error al crear prompt de imagen:", error)
        return { success: false, error: error.message }
      }

      console.log("Prompt de imagen creado con éxito. ID:", promptId)
      return { success: true, promptId }
    } catch (error: any) {
      console.error("Error inesperado al crear prompt de imagen:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }

  /**
   * Obtiene los prompts de imagen de un clip
   */
  static async getPromptsImagenByClipId(
    clipId: string,
  ): Promise<{ success: boolean; prompts?: PromptImagen[]; error?: string }> {
    try {
      console.log("Obteniendo prompts de imagen para el clip:", clipId)

      const supabase = getSupabaseClient()

      const { data, error } = await supabase.from("prompts_imagenes").select("*").eq("clip_id", clipId)

      if (error) {
        console.error("Error al obtener prompts de imagen:", error)
        return { success: false, error: error.message }
      }

      console.log(`Se encontraron ${data.length} prompts de imagen`)
      return { success: true, prompts: data as PromptImagen[] }
    } catch (error: any) {
      console.error("Error inesperado al obtener prompts de imagen:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }

  /**
   * Crea un nuevo prompt de video para un clip
   */
  static async createPromptVideo(
    promptData: Omit<PromptVideo, "id" | "created_at">,
  ): Promise<{ success: boolean; promptId?: string; error?: string }> {
    try {
      console.log("Creando prompt de video:", promptData)

      const supabase = getSupabaseClient()
      const promptId = crypto.randomUUID()

      const { error } = await supabase.from("prompts_videos").insert({
        id: promptId,
        ...promptData,
        created_at: new Date().toISOString(),
      })

      if (error) {
        console.error("Error al crear prompt de video:", error)
        return { success: false, error: error.message }
      }

      console.log("Prompt de video creado con éxito. ID:", promptId)
      return { success: true, promptId }
    } catch (error: any) {
      console.error("Error inesperado al crear prompt de video:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }

  /**
   * Obtiene los prompts de video de un clip
   */
  static async getPromptsVideoByClipId(
    clipId: string,
  ): Promise<{ success: boolean; prompts?: PromptVideo[]; error?: string }> {
    try {
      console.log("Obteniendo prompts de video para el clip:", clipId)

      const supabase = getSupabaseClient()

      const { data, error } = await supabase.from("prompts_videos").select("*").eq("clip_id", clipId)

      if (error) {
        console.error("Error al obtener prompts de video:", error)
        return { success: false, error: error.message }
      }

      console.log(`Se encontraron ${data.length} prompts de video`)
      return { success: true, prompts: data as PromptVideo[] }
    } catch (error: any) {
      console.error("Error inesperado al obtener prompts de video:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }

  /**
   * Obtiene toda la estructura de un video, incluyendo clips y sus elementos relacionados
   */
  static async getCompleteVideoStructure(videoId: string): Promise<{
    success: boolean
    video?: VideoStructure
    clips?: Array<
      Clip & {
        guion?: Guion
        instruccion_visual?: InstruccionVisual
        textos_pantalla?: TextoPantalla[]
        musica_sfx?: MusicaSfx
        prompts_imagen?: PromptImagen[]
        prompts_video?: PromptVideo[]
      }
    >
    error?: string
  }> {
    try {
      console.log("Obteniendo estructura completa del video:", videoId)

      // Obtener la estructura del video
      const videoResult = await this.getVideoStructureById(videoId)
      if (!videoResult.success) {
        return { success: false, error: videoResult.error }
      }

      // Obtener los clips del video
      const clipsResult = await this.getClipsByVideoId(videoId)
      if (!clipsResult.success) {
        return { success: false, error: clipsResult.error }
      }

      // Para cada clip, obtener sus elementos relacionados
      const clipsWithDetails = await Promise.all(
        clipsResult.clips!.map(async (clip) => {
          // Obtener el guion
          const guionResult = await this.getGuionByClipId(clip.id)

          // Obtener la instrucción visual
          const instruccionResult = await this.getInstruccionVisualByClipId(clip.id)

          // Obtener los textos en pantalla
          const textosResult = await this.getTextosPantallaByClipId(clip.id)

          // Obtener la configuración de música y SFX
          const musicaResult = await this.getMusicaSfxByClipId(clip.id)

          // Obtener los prompts de imagen
          const promptsImagenResult = await this.getPromptsImagenByClipId(clip.id)

          // Obtener los prompts de video
          const promptsVideoResult = await this.getPromptsVideoByClipId(clip.id)

          return {
            ...clip,
            guion: guionResult.success ? guionResult.guion : undefined,
            instruccion_visual: instruccionResult.success ? instruccionResult.instruccion : undefined,
            textos_pantalla: textosResult.success ? textosResult.textos : [],
            musica_sfx: musicaResult.success ? musicaResult.musica : undefined,
            prompts_imagen: promptsImagenResult.success ? promptsImagenResult.prompts : [],
            prompts_video: promptsVideoResult.success ? promptsVideoResult.prompts : [],
          }
        }),
      )

      console.log("Estructura completa del video obtenida con éxito")
      return {
        success: true,
        video: videoResult.video,
        clips: clipsWithDetails,
      }
    } catch (error: any) {
      console.error("Error inesperado al obtener estructura completa del video:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }

  /**
   * Crea una estructura de video completa a partir de un video existente
   */
  static async createVideoStructureFromExistingVideo(
    originalVideoId: string,
    userId: string,
    videoData: Partial<VideoStructure>,
    clips: Array<
      Omit<Clip, "id" | "video_id" | "created_at"> & {
        guion?: Omit<Guion, "id" | "clip_id" | "created_at">
        instruccion_visual?: Omit<InstruccionVisual, "id" | "clip_id" | "created_at">
        textos_pantalla?: Array<Omit<TextoPantalla, "id" | "clip_id" | "created_at">>
        musica_sfx?: Omit<MusicaSfx, "id" | "clip_id" | "created_at">
        prompts_imagen?: Array<Omit<PromptImagen, "id" | "clip_id" | "created_at">>
        prompts_video?: Array<Omit<PromptVideo, "id" | "clip_id" | "created_at">>
      }
    >,
  ): Promise<{ success: boolean; videoId?: string; error?: string }> {
    try {
      console.log("Creando estructura de video a partir de video existente:", originalVideoId)

      // Crear la estructura del video
      const videoResult = await this.createVideoStructure({
        ...videoData,
        user_id: userId,
        original_video_id: originalVideoId,
      } as Omit<VideoStructure, "id" | "created_at">)

      if (!videoResult.success) {
        return { success: false, error: videoResult.error }
      }

      const videoId = videoResult.videoId!

      // Crear los clips y sus elementos relacionados
      for (const clipData of clips) {
        // Crear el clip
        const clipResult = await this.createClip({
          video_id: videoId,
          clip_number: clipData.clip_number,
          tiempo: clipData.tiempo,
          descripcion_visual: clipData.descripcion_visual,
          disrupcion_aplicada: clipData.disrupcion_aplicada,
        })

        if (!clipResult.success) {
          console.error("Error al crear clip:", clipResult.error)
          continue
        }

        const clipId = clipResult.clipId!

        // Crear el guion si existe
        if (clipData.guion) {
          await this.createGuion({
            clip_id: clipId,
            texto: clipData.guion.texto,
          })
        }

        // Crear la instrucción visual si existe
        if (clipData.instruccion_visual) {
          await this.createInstruccionVisual({
            clip_id: clipId,
            paleta: clipData.instruccion_visual.paleta,
            emocion: clipData.instruccion_visual.emocion,
            estilo: clipData.instruccion_visual.estilo,
            encuadre: clipData.instruccion_visual.encuadre,
          })
        }

        // Crear los textos en pantalla si existen
        if (clipData.textos_pantalla && clipData.textos_pantalla.length > 0) {
          for (const texto of clipData.textos_pantalla) {
            await this.createTextoPantalla({
              clip_id: clipId,
              texto: texto.texto,
            })
          }
        }

        // Crear la configuración de música y SFX si existe
        if (clipData.musica_sfx) {
          await this.createMusicaSfx({
            clip_id: clipId,
            musica: clipData.musica_sfx.musica,
            sfx: clipData.musica_sfx.sfx,
          })
        }

        // Crear los prompts de imagen si existen
        if (clipData.prompts_imagen && clipData.prompts_imagen.length > 0) {
          for (const prompt of clipData.prompts_imagen) {
            await this.createPromptImagen({
              clip_id: clipId,
              prompt_text: prompt.prompt_text,
            })
          }
        }

        // Crear los prompts de video si existen
        if (clipData.prompts_video && clipData.prompts_video.length > 0) {
          for (const prompt of clipData.prompts_video) {
            await this.createPromptVideo({
              clip_id: clipId,
              subject: prompt.subject,
              action: prompt.action,
              environment: prompt.environment,
              lighting: prompt.lighting,
              camera: prompt.camera,
              style: prompt.style,
              effects: prompt.effects,
            })
          }
        }
      }

      console.log("Estructura de video creada con éxito a partir de video existente. ID:", videoId)
      return { success: true, videoId }
    } catch (error: any) {
      console.error("Error inesperado al crear estructura de video a partir de video existente:", error)
      return { success: false, error: error.message || "Error inesperado" }
    }
  }
}
