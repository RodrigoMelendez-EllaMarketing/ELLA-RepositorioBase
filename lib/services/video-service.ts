import supabase from "@/lib/supabase-client"
import { N8nGuionNarrativoService } from "@/lib/services/n8n-guion-narrativo-service"

// Tipos basados en el esquema de la base de datos
interface VideoGeneralFormData {
  titulo: string
  contexto_entorno: string
  cantidad_clips: string
  cantidad_clips_custom?: string
  incluir_dialogos: boolean
  duracion_total?: string | null
  estilo_visual: string
  estilo_visual_custom?: string
  iluminacion: string
  iluminacion_custom?: string
  tipo_de_toma: string
  tipo_de_toma_custom?: string
  efectos_sonido: string
  efectos_sonido_custom?: string
  personaje_principal?: string | null
  movimientos_personaje?: string
  movimiento_de_camara?: string
  movimiento_de_camara_custom?: string
  seed?: number | null
}

interface VideoGuionNarrativoFormData {
  personaje_principal: string
  movimientos_personaje?: string
  escenario?: string
  angulo_camara?: string
  cantidad_clips: number
  guion_personaje: string
  con_audio: boolean
}

interface VideoPodcastFormData {
  hook: string
  b_roll: string
  subtitles: string
  language: string
}

interface VideoNoticiasFormData {
  fuente_noticias: string
  categoria: string
  region: string
  idioma: string
  duracion_video: number
  incluir_imagenes: boolean
  estilo_presentacion: string
}

interface VideoClientFormData {
  titulo: string
  descripcion: string
  duracion: number
  tipo_contenido: string
}

// Función de ayuda para depurar
const logDebug = (message: string, data?: any) => {
  console.log(`[VideoService] ${message}`, data || "")
}

/**
 * Crear un video general con todas las opciones
 */
export async function createGeneralVideo(
  userId: string,
  title: string,
  options: VideoGeneralFormData,
  supabaseClient: any, // Cliente de Supabase autenticado
): Promise<{ success: boolean; error?: string; videoId?: string }> {
  try {
    logDebug(`Iniciando creación de video general: ${title} para usuario ${userId}`)

    const videoId = crypto.randomUUID()

    // Preparar datos para la tabla videos (solo campos que existen)
    const videoInsertData = {
      id: videoId,
      user_id: userId,
      title: title,
      url: null,
      type: "general",
      status: "processing",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    logDebug("Insertando video con datos:", videoInsertData)

    const { error: videoError } = await supabaseClient.from("videos").insert(videoInsertData)

    if (videoError) {
      console.error("Error al insertar video:", videoError)
      return { success: false, error: videoError.message }
    }

    // Insertar en video_general_options
    const optionsInsertData = {
      id: crypto.randomUUID(),
      video_id: videoId,
      titulo: options.titulo,
      contexto_entorno: options.contexto_entorno,
      cantidad_clips:
        options.cantidad_clips === "otro"
          ? Number.parseInt(options.cantidad_clips_custom || "1")
          : Number.parseInt(options.cantidad_clips || "1"),
      incluir_dialogos: options.incluir_dialogos,
      duracion_total: options.duracion_total,
      estilo_visual: options.estilo_visual,
      iluminacion: options.iluminacion,
      tipo_de_toma: options.tipo_de_toma,
      efectos_sonido: options.efectos_sonido,
      personaje_principal: options.personaje_principal || null,
      movimientos_personaje: options.movimientos_personaje || null,
      movimiento_de_camara: options.movimiento_de_camara || null,
      seed: options.seed ?? null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    logDebug("Insertando opciones generales con datos:", optionsInsertData)

    const { error: optionsError } = await supabaseClient.from("video_general_options").insert(optionsInsertData)

    if (optionsError) {
      console.error("Error al insertar opciones generales:", optionsError)
      // Rollback: eliminar el video si falló la inserción de opciones
      await supabaseClient.from("videos").delete().eq("id", videoId)
      return { success: false, error: optionsError.message }
    }

    logDebug("Video general creado exitosamente")
    return {
      success: true,
      videoId: videoId,
    }
  } catch (error) {
    console.error("Error inesperado:", error)
    return {
      success: false,
      error: "Error inesperado al crear el video: " + (error instanceof Error ? error.message : String(error)),
    }
  }
}

/**
 * Crear un video guión narrativo
 */
export async function createGuionNarrativoVideo(
  userId: string,
  title: string,
  options: VideoGuionNarrativoFormData,
): Promise<{ success: boolean; error?: string; videoId?: string }> {
  try {
    logDebug(`Iniciando creación de video guión narrativo: ${title} para usuario ${userId}`)

    const videoId = crypto.randomUUID()

    // Preparar datos para la tabla videos
    const videoInsertData = {
      id: videoId,
      user_id: userId,
      title: title,
      url: null,
      type: "guion_narrativo",
      status: "processing",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    logDebug("Insertando video guión narrativo con datos:", videoInsertData)

    const { error: videoError } = await supabase.from("videos").insert(videoInsertData)

    if (videoError) {
      console.error("Error al insertar video guión narrativo:", videoError)
      return { success: false, error: videoError.message }
    }

    // Preparar datos para video_guion_narrativo_options
    const optionsInsertData = {
      id: crypto.randomUUID(),
      video_id: videoId,
      personaje_principal: options.personaje_principal,
      movimientos_personaje: options.movimientos_personaje || null,
      escenario: options.escenario || null,
      angulo_camara: options.angulo_camara || null,
      cantidad_clips: options.cantidad_clips,
      guion_personaje: options.guion_personaje,
      con_audio: options.con_audio,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    logDebug("Insertando opciones guión narrativo con datos:", optionsInsertData)

    const { error: optionsError } = await supabase.from("video_guion_narrativo_options").insert(optionsInsertData)

    if (optionsError) {
      console.error("Error al insertar opciones guión narrativo:", optionsError)
      // Rollback: eliminar el video si falló la inserción de opciones
      await supabase.from("videos").delete().eq("id", videoId)
      return { success: false, error: optionsError.message }
    }

    // Enviar a n8n
    try {
      const n8nPayload = N8nGuionNarrativoService.mapFormDataToN8nPayload(options, videoId, userId)
      const n8nResult = await N8nGuionNarrativoService.sendToN8n(n8nPayload)

      if (!n8nResult.success) {
        console.warn("Error al enviar guión narrativo a n8n:", n8nResult.error)
      }
    } catch (n8nError) {
      console.warn("Error al procesar n8n guión narrativo:", n8nError)
    }

    logDebug("Video guión narrativo creado exitosamente")
    return {
      success: true,
      videoId: videoId,
    }
  } catch (error) {
    console.error("Error inesperado:", error)
    return { success: false, error: "Error inesperado al crear el video guión narrativo" }
  }
}

/**
 * Crear un video podcast
 */
export async function createPodcastVideo(
  userId: string,
  title: string,
  options: VideoPodcastFormData,
): Promise<{ success: boolean; error?: string; videoId?: string }> {
  try {
    logDebug(`Iniciando creación de video podcast: ${title} para usuario ${userId}`)

    const videoId = crypto.randomUUID()

    // Preparar datos para la tabla videos
    const videoInsertData = {
      id: videoId,
      user_id: userId,
      title: title,
      url: null,
      type: "podcast",
      status: "processing",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    logDebug("Insertando video podcast con datos:", videoInsertData)

    const { error: videoError } = await supabase.from("videos").insert(videoInsertData)

    if (videoError) {
      console.error("Error al insertar video podcast:", videoError)
      return { success: false, error: videoError.message }
    }

    // Preparar datos para video_podcast_options
    const optionsInsertData = {
      id: crypto.randomUUID(),
      video_id: videoId,
      hook: options.hook,
      b_roll: options.b_roll,
      subtitles: options.subtitles,
      language: options.language,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    logDebug("Insertando opciones podcast con datos:", optionsInsertData)

    const { error: optionsError } = await supabase.from("video_podcast_options").insert(optionsInsertData)

    if (optionsError) {
      console.error("Error al insertar opciones podcast:", optionsError)
      // Rollback: eliminar el video si falló la inserción de opciones
      await supabase.from("videos").delete().eq("id", videoId)
      return { success: false, error: optionsError.message }
    }

    logDebug("Video podcast creado exitosamente")
    return {
      success: true,
      videoId: videoId,
    }
  } catch (error) {
    console.error("Error inesperado:", error)
    return { success: false, error: "Error inesperado al crear el video podcast" }
  }
}

/**
 * Crear un video de noticias
 */
export async function createNoticiasVideo(
  userId: string,
  title: string,
  options: VideoNoticiasFormData,
): Promise<{ success: boolean; error?: string; videoId?: string }> {
  try {
    logDebug(`Iniciando creación de video noticias: ${title} para usuario ${userId}`)

    const videoId = crypto.randomUUID()

    // Preparar datos para la tabla videos
    const videoInsertData = {
      id: videoId,
      user_id: userId,
      title: title,
      url: null,
      type: "noticias",
      status: "processing",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    logDebug("Insertando video noticias con datos:", videoInsertData)

    const { error: videoError } = await supabase.from("videos").insert(videoInsertData)

    if (videoError) {
      console.error("Error al insertar video noticias:", videoError)
      return { success: false, error: videoError.message }
    }

    // Preparar datos para video_noticias_options
    const optionsInsertData = {
      id: crypto.randomUUID(),
      video_id: videoId,
      fuente_noticias: options.fuente_noticias,
      categoria: options.categoria,
      region: options.region,
      idioma: options.idioma,
      duracion_video: options.duracion_video,
      incluir_imagenes: options.incluir_imagenes,
      estilo_presentacion: options.estilo_presentacion,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    logDebug("Insertando opciones noticias con datos:", optionsInsertData)

    const { error: optionsError } = await supabase.from("video_noticias_options").insert(optionsInsertData)

    if (optionsError) {
      console.error("Error al insertar opciones noticias:", optionsError)
      // Rollback: eliminar el video si falló la inserción de opciones
      await supabase.from("videos").delete().eq("id", videoId)
      return { success: false, error: optionsError.message }
    }

    logDebug("Video noticias creado exitosamente")
    return {
      success: true,
      videoId: videoId,
    }
  } catch (error) {
    console.error("Error inesperado:", error)
    return { success: false, error: "Error inesperado al crear el video de noticias" }
  }
}

/**
 * Crear un video client (función requerida para compatibilidad)
 */
export async function createClientVideo(
  userId: string,
  title: string,
  options: VideoClientFormData,
): Promise<{ success: boolean; error?: string; videoId?: string }> {
  try {
    logDebug(`Iniciando creación de video client: ${title} para usuario ${userId}`)

    const videoId = crypto.randomUUID()

    // Preparar datos para la tabla videos
    const videoInsertData = {
      id: videoId,
      user_id: userId,
      title: title,
      url: null,
      type: "client",
      status: "processing",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }

    logDebug("Insertando video client con datos:", videoInsertData)

    const { error: videoError } = await supabase.from("videos").insert(videoInsertData)

    if (videoError) {
      console.error("Error al insertar video client:", videoError)
      return { success: false, error: videoError.message }
    }

    logDebug("Video client creado exitosamente")
    return {
      success: true,
      videoId: videoId,
    }
  } catch (error) {
    console.error("Error inesperado:", error)
    return { success: false, error: "Error inesperado al crear el video client" }
  }
}

/**
 * Obtener videos de un usuario con sus opciones
 */
export async function getUserVideosWithOptions(
  userId: string,
  filterType?: string,
): Promise<{ success: boolean; error?: string; videos?: any[] }> {
  try {
    console.log("Obteniendo videos para el usuario:", userId, "con filtro:", filterType)

    // Construir la consulta base
    let query = supabase.from("videos").select("*").eq("user_id", userId).order("created_at", { ascending: false })

    // Aplicar filtro si se especifica
    if (filterType && filterType !== "todos") {
      query = query.eq("type", filterType)
    }

    const { data: videos, error } = await query

    if (error) {
      console.error("Error al obtener los videos:", error)
      return { success: false, error: error.message }
    }


    // Si encontramos videos, buscamos sus detalles extra para tener las imágenes
    if (videos && videos.length > 0) {
      
      // Separamos los IDs de las noticias
      const newsVideoIds = videos
        .filter(v => v.type === 'noticias')
        .map(v => v.id);

      // Si hay noticias, traemos sus opciones (donde está la url_imagen)
      let newsOptions = [];
      if (newsVideoIds.length > 0) {
        const { data: opts } = await supabase
          .from('video_noticias_options')
          .select('video_id, url_imagen, tema_nota') // Traemos lo importante
          .in('video_id', newsVideoIds);
        newsOptions = opts || [];
      }

      // Fusionamos la información
      const videosWithData = videos.map(video => {
        let options = null;
        if (video.type === 'noticias') {
          options = newsOptions.find(o => o.video_id === video.id);
        }
        // Podrías agregar aquí lógica para otros tipos si lo necesitas luego
        
        return {
          ...video,
          options: options || {} // Ahora sí llevamos las opciones al frontend
        };
      });
      console.log(`Se encontraron ${videosWithData.length} videos enriquecidos`)
      return { success: true, videos: videosWithData }
    }
    return { success: true, videos: videos || [] }
  } catch (error) {
    console.error("Error inesperado:", error)
    return { success: false, error: "Error inesperado al obtener los videos" }
  }
}

/**
 * Obtener un video específico con sus opciones
 */
export async function getVideoWithOptions(videoId: string) {
  try {
    // Obtenemos el video
    const { data: video, error: videoError } = await supabase.from("videos").select("*").eq("id", videoId).maybeSingle()

    if (videoError) {
      console.error("Error al obtener el video:", videoError)
      return { success: false, error: videoError.message }
    }

    if (!video) {
      return { success: false, error: "Video no encontrado" }
    }

    // Obtenemos las opciones según el tipo de video
    let options = null

    try {
      switch (video.type) {
        case "general":
          const { data: generalOptions } = await supabase
            .from("video_general_options")
            .select("*")
            .eq("video_id", videoId)
            .maybeSingle()
          options = generalOptions
          break

        case "podcast":
          const { data: podcastOptions } = await supabase
            .from("video_podcast_options")
            .select("*")
            .eq("video_id", videoId)
            .maybeSingle()
          options = podcastOptions
          break

        case "guion_narrativo":
          const { data: guionOptions } = await supabase
            .from("video_guion_narrativo_options")
            .select("*")
            .eq("video_id", videoId)
            .maybeSingle()
          options = guionOptions
          break

        case "noticias":
          const { data: noticiasOptions } = await supabase
            .from("video_noticias_options")
            .select("*")
            .eq("video_id", videoId)
            .maybeSingle()
          options = noticiasOptions
          break

        case "video_directo":
          const { data: directoOptions } = await supabase
            .from("video_directo_options")
            .select("*")
            .eq("video_id", videoId)
            .maybeSingle()
          options = directoOptions
          break

        default:
          console.log(`Tipo de video no reconocido: ${video.type}`)
          break
      }
    } catch (error) {
      console.warn(`Error al obtener opciones para video ${videoId}:`, error)
    }

    return { success: true, video: { ...video, options } }
  } catch (error) {
    console.error("Error inesperado:", error)
    return { success: false, error: "Error inesperado al obtener el video" }
  }
}

/**
 * Actualizar el estado de un video
 */
export async function updateVideoStatus(videoId: string, status: string, url?: string) {
  try {
    const updateData: any = {
      status,
      updated_at: new Date().toISOString(),
    }

    if (url) {
      updateData.url = url
    }

    const { error } = await supabase.from("videos").update(updateData).eq("id", videoId)

    if (error) {
      console.error("Error al actualizar estado del video:", error)
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error) {
    console.error("Error inesperado:", error)
    return { success: false, error: "Error inesperado al actualizar el video" }
  }
}

// Función para compatibilidad hacia atrás
export async function getUserVideos(userId: string) {
  return getUserVideosWithOptions(userId)
}
