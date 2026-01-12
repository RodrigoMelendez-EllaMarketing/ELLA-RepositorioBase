import { getSupabaseClient } from "@/lib/supabase/client"
import type { Database } from "@/lib/supabase/database.types"

export type GeneratedImage = Database["public"]["Tables"]["generated_images"]["Row"]
export type GeneratedImageInsert = Database["public"]["Tables"]["generated_images"]["Insert"]
export type GeneratedImageUpdate = Database["public"]["Tables"]["generated_images"]["Update"]

export class ImageGenerationService {
  /**
   * Guarda una nueva imagen generada en la base de datos
   */
  static async saveGeneratedImage(
    imageData: GeneratedImageInsert,
  ): Promise<{ success: boolean; imageId?: number; error?: string }> {
    try {
      console.log("Guardando imagen generada:", imageData)

      const supabase = getSupabaseClient()

      const { data, error } = await supabase.from("generated_images").insert(imageData).select("id").single()

      if (error) {
        console.error("Error al guardar la imagen generada:", error)
        return { success: false, error: error.message }
      }

      console.log("Imagen generada guardada con éxito. ID:", data.id)
      return { success: true, imageId: data.id }
    } catch (error) {
      console.error("Error inesperado al guardar la imagen generada:", error)
      return { success: false, error: "Error inesperado al guardar la imagen generada" }
    }
  }

  /**
   * Actualiza una imagen generada existente
   */
  static async updateGeneratedImage(
    imageId: number,
    updateData: GeneratedImageUpdate,
  ): Promise<{ success: boolean; error?: string }> {
    try {
      console.log(`Actualizando imagen generada ${imageId}:`, updateData)

      const supabase = getSupabaseClient()

      const { error } = await supabase.from("generated_images").update(updateData).eq("id", imageId)

      if (error) {
        console.error("Error al actualizar la imagen generada:", error)
        return { success: false, error: error.message }
      }

      console.log("Imagen generada actualizada con éxito")
      return { success: true }
    } catch (error) {
      console.error("Error inesperado al actualizar la imagen generada:", error)
      return { success: false, error: "Error inesperado al actualizar la imagen generada" }
    }
  }

  /**
   * Obtiene todas las imágenes generadas para un video específico
   */
  static async getImagesByVideoId(
    videoId: string,
  ): Promise<{ success: boolean; images?: GeneratedImage[]; error?: string }> {
    try {
      console.log("Obteniendo imágenes generadas para el video:", videoId)

      const supabase = getSupabaseClient()

      const { data, error } = await supabase
        .from("generated_images")
        .select("*")
        .eq("video_id", videoId)
        .order("scene_number", { ascending: true })

      if (error) {
        console.error("Error al obtener imágenes generadas:", error)
        return { success: false, error: error.message }
      }

      console.log(`Se encontraron ${data.length} imágenes generadas`)
      return { success: true, images: data }
    } catch (error) {
      console.error("Error inesperado al obtener imágenes generadas:", error)
      return { success: false, error: "Error inesperado al obtener imágenes generadas" }
    }
  }

  /**
   * Obtiene una imagen generada específica por su ID
   */
  static async getImageById(imageId: number): Promise<{ success: boolean; image?: GeneratedImage; error?: string }> {
    try {
      console.log("Obteniendo imagen generada. ID:", imageId)

      const supabase = getSupabaseClient()

      const { data, error } = await supabase.from("generated_images").select("*").eq("id", imageId).single()

      if (error) {
        console.error("Error al obtener imagen generada:", error)
        return { success: false, error: error.message }
      }

      console.log("Imagen generada encontrada:", data)
      return { success: true, image: data }
    } catch (error) {
      console.error("Error inesperado al obtener imagen generada:", error)
      return { success: false, error: "Error inesperado al obtener imagen generada" }
    }
  }

  /**
   * Elimina una imagen generada
   */
  static async deleteImage(imageId: number): Promise<{ success: boolean; error?: string }> {
    try {
      console.log("Eliminando imagen generada. ID:", imageId)

      const supabase = getSupabaseClient()

      const { error } = await supabase.from("generated_images").delete().eq("id", imageId)

      if (error) {
        console.error("Error al eliminar imagen generada:", error)
        return { success: false, error: error.message }
      }

      console.log("Imagen generada eliminada con éxito")
      return { success: true }
    } catch (error) {
      console.error("Error inesperado al eliminar imagen generada:", error)
      return { success: false, error: "Error inesperado al eliminar imagen generada" }
    }
  }

  /**
   * Actualiza la URL del video corto generado a partir de una imagen
   */
  static async updateShortVideoUrl(
    imageId: number,
    shortVideoUrl: string,
  ): Promise<{ success: boolean; error?: string }> {
    return this.updateGeneratedImage(imageId, { short_video_url: shortVideoUrl })
  }

  // Agregar nuevos métodos para trabajar con los campos adicionales

  /**
   * Guarda información de script y prompts para un video
   */
  static async saveVideoGenerationData(
    videoId: string,
    data: {
      titulo?: string
      tema?: string
      script_voiceover?: any
      prompts_imagenes?: any
      prompts_videos?: any
      estructura_clips?: any
      prompt_videogen?: any
      prompt_musica_videogen?: any
    },
  ) {
    try {
      console.log("Guardando datos de generación para el video:", videoId)

      if (!videoId) {
        console.error("Error: videoId es requerido")
        return { success: false, error: "ID de video es requerido" }
      }

      const supabase = getSupabaseClient()

      // Verificar si ya existe una entrada para este video
      const { data: existingData, error: checkError } = await supabase
        .from("generated_images")
        .select("id")
        .eq("video_id", videoId)
        .limit(1)

      if (checkError) {
        console.error("Error al verificar datos existentes:", checkError)
        return { success: false, error: checkError.message }
      }

      // Preparar los datos a guardar
      const dataToSave = {
        video_id: videoId,
        titulo: data.titulo || null,
        tema: data.tema || null,
        script_voiceover: data.script_voiceover || null,
        prompts_imagenes: data.prompts_imagenes || null,
        prompts_videos: data.prompts_videos || null,
        estructura_clips: data.estructura_clips || null,
        prompt_videogen: data.prompt_videogen || null,
        prompt_musica_videogen: data.prompt_musica_videogen || null,
        fecha_creacion: new Date().toISOString(),
      }

      let result

      // Si ya existe, actualizar; si no, insertar
      if (existingData && existingData.length > 0) {
        const { error: updateError } = await supabase
          .from("generated_images")
          .update(dataToSave)
          .eq("video_id", videoId)

        if (updateError) {
          console.error("Error al actualizar datos de generación:", updateError)
          return { success: false, error: updateError.message }
        }

        result = { success: true, message: "Datos de generación actualizados" }
      } else {
        // Crear una nueva entrada
        const { error: insertError } = await supabase.from("generated_images").insert({
          ...dataToSave,
          scene_number: 1, // Valor por defecto para scene_number
          prompt_image: data.prompts_imagenes ? JSON.stringify(data.prompts_imagenes).substring(0, 255) : null,
        })

        if (insertError) {
          console.error("Error al insertar datos de generación:", insertError)
          return { success: false, error: insertError.message }
        }

        result = { success: true, message: "Datos de generación guardados" }
      }

      console.log("Datos de generación guardados con éxito para el video:", videoId)
      return result
    } catch (error) {
      console.error("Error inesperado al guardar datos de generación:", error)
      return { success: false, error: "Error inesperado al guardar datos de generación" }
    }
  }

  /**
   * Obtiene los datos de generación para un video específico
   */
  static async getVideoGenerationData(videoId: string): Promise<{
    success: boolean
    data?: {
      titulo?: string
      tema?: string
      script_voiceover?: any
      prompts_imagenes?: any
      prompts_videos?: any
      estructura_clips?: any
      prompt_videogen?: any
      prompt_musica_videogen?: any
      fecha_creacion?: string
    }
    error?: string
  }> {
    try {
      console.log("Obteniendo datos de generación para el video:", videoId)

      const supabase = getSupabaseClient()

      const { data, error } = await supabase
        .from("generated_images")
        .select(
          "titulo, tema, script_voiceover, prompts_imagenes, prompts_videos, estructura_clips, prompt_videogen, prompt_musica_videogen, fecha_creacion",
        )
        .eq("video_id", videoId)
        .limit(1)
        .single()

      if (error) {
        // Si no hay resultados, no es un error crítico
        if (error.code === "PGRST116") {
          console.log("No se encontraron datos de generación para este video")
          return { success: true, data: {} }
        }

        console.error("Error al obtener datos de generación:", error)
        return { success: false, error: error.message }
      }

      console.log("Datos de generación encontrados:", data)
      return { success: true, data }
    } catch (error) {
      console.error("Error inesperado al obtener datos de generación:", error)
      return { success: false, error: "Error inesperado al obtener datos de generación" }
    }
  }
}
