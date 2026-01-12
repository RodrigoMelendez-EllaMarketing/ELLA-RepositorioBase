import { getSupabaseClient } from "@/lib/supabase/client"

export class VideoDebugService {
  // Verificar que un video y sus opciones se guardaron correctamente
  static async verifyVideoCreation(videoId: string) {
    try {
      const supabase = getSupabaseClient()

      console.log(`=== VERIFICANDO VIDEO ${videoId} ===`)

      // Verificar video en tabla videos
      const { data: video, error: videoError } = await supabase.from("videos").select("*").eq("id", videoId).single()

      if (videoError) {
        console.error("❌ Error al obtener video:", videoError)
        return { success: false, error: videoError.message }
      }

      console.log("✅ Video encontrado en tabla videos:", video)

      // Verificar opciones en video_general_options
      const { data: options, error: optionsError } = await supabase
        .from("video_general_options")
        .select("*")
        .eq("video_id", videoId)
        .single()

      if (optionsError) {
        console.error("❌ Error al obtener opciones:", optionsError)
        return { success: false, error: optionsError.message }
      }

      console.log("✅ Opciones encontradas en video_general_options:", options)

      // Verificar que todos los campos importantes están presentes
      const missingFields = []

      const requiredVideoFields = ["id", "user_id", "title", "type", "status"]
      requiredVideoFields.forEach((field) => {
        if (!video[field]) {
          missingFields.push(`video.${field}`)
        }
      })

      const requiredOptionFields = ["titulo", "tema_principal", "tipo_hook", "tono_deseado"]
      requiredOptionFields.forEach((field) => {
        if (!options[field]) {
          missingFields.push(`options.${field}`)
        }
      })

      if (missingFields.length > 0) {
        console.warn("⚠️ Campos faltantes:", missingFields)
      }

      console.log("=== VERIFICACIÓN COMPLETADA ===")

      return {
        success: true,
        video,
        options,
        missingFields,
      }
    } catch (error) {
      console.error("❌ Error en verificación:", error)
      return { success: false, error: error instanceof Error ? error.message : "Error desconocido" }
    }
  }

  // Obtener todos los videos de un usuario con debug
  static async debugUserVideos(userId: string) {
    try {
      const supabase = getSupabaseClient()

      console.log(`=== DEBUG VIDEOS USUARIO ${userId} ===`)

      // Obtener videos
      const { data: videos, error: videosError } = await supabase
        .from("videos")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })

      if (videosError) {
        console.error("❌ Error al obtener videos:", videosError)
        return { success: false, error: videosError.message }
      }

      console.log(`✅ Encontrados ${videos.length} videos:`, videos)

      // Para cada video, obtener sus opciones
      const videosWithOptions = await Promise.all(
        videos.map(async (video) => {
          if (video.type === "general") {
            const { data: options, error: optionsError } = await supabase
              .from("video_general_options")
              .select("*")
              .eq("video_id", video.id)
              .single()

            if (optionsError) {
              console.warn(`⚠️ No se encontraron opciones para video ${video.id}:`, optionsError)
              return { ...video, options: null, hasOptions: false }
            }

            console.log(`✅ Opciones encontradas para video ${video.id}:`, options)
            return { ...video, options, hasOptions: true }
          }

          return { ...video, options: null, hasOptions: false }
        }),
      )

      console.log("=== DEBUG COMPLETADO ===")

      return {
        success: true,
        videos: videosWithOptions,
      }
    } catch (error) {
      console.error("❌ Error en debug:", error)
      return { success: false, error: error instanceof Error ? error.message : "Error desconocido" }
    }
  }
}
