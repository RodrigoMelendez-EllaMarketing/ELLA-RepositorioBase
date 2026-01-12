import { getSupabaseClient } from "@/lib/supabase/client"

export class SupabaseStorageService {
  private static readonly BUCKET_NAME = "videospodcast"

  /**
   * Upload a file directly to Supabase Storage from the client
   */
  static async uploadFileDirectly(
    file: File,
    userId: string,
    onProgress?: (progress: number) => void,
  ): Promise<{
    success: boolean
    url?: string
    path?: string
    error?: string
  }> {
    try {
      console.log("=== SUBIENDO ARCHIVO DIRECTAMENTE A SUPABASE ===")
      console.log("Archivo:", {
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)}MB`,
        type: file.type,
      })
      console.log("Usuario ID:", userId)

      const supabase = getSupabaseClient()

      // Generate unique filename
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
      const fileExtension = file.name.split(".").pop() || "mp4"
      const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_")
      const fileName = `PodcastCompleto/${userId}_${sanitizedFileName}`

      console.log("Ruta del archivo en bucket:", fileName)

      // Upload file directly without checking bucket existence
      // The bucket "videospodcast" already exists as confirmed by the user
      const { data, error } = await supabase.storage.from(this.BUCKET_NAME).upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      })

      if (error) {
        console.error("❌ Error al subir archivo:", error)

        // Provide more specific error messages
        if (error.message.includes("Bucket not found")) {
          return {
            success: false,
            error: "El bucket 'videospodcast' no se encuentra. Verifica que existe en Supabase Storage.",
          }
        }

        if (error.message.includes("The resource already exists")) {
          return {
            success: false,
            error: "Ya existe un archivo con ese nombre. Intenta subir el archivo nuevamente.",
          }
        }

        if (error.message.includes("Payload too large")) {
          return {
            success: false,
            error: "El archivo es demasiado grande. Máximo permitido: 5GB para video, 1GB para audio.",
          }
        }

        return {
          success: false,
          error: `Error al subir archivo: ${error.message}`,
        }
      }

      console.log("✅ Archivo subido exitosamente:", data)

      // Get public URL
      const { data: urlData } = supabase.storage.from(this.BUCKET_NAME).getPublicUrl(fileName)

      if (!urlData.publicUrl) {
        console.error("❌ No se pudo obtener la URL pública")
        return {
          success: false,
          error: "No se pudo obtener la URL pública del archivo",
        }
      }

      console.log("✅ URL pública generada:", urlData.publicUrl)
      console.log("✅ Ruta del archivo:", fileName)

      return {
        success: true,
        url: urlData.publicUrl,
        path: fileName,
      }
    } catch (error) {
      console.error("❌ Error inesperado al subir archivo:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado al subir archivo",
      }
    }
  }

  /**
   * Delete a file from Supabase Storage
   */
  static async deleteFile(filePath: string): Promise<{
    success: boolean
    error?: string
  }> {
    try {
      console.log("=== ELIMINANDO ARCHIVO DEL BUCKET ===")
      console.log("Ruta del archivo:", filePath)

      const supabase = getSupabaseClient()

      const { error } = await supabase.storage.from(this.BUCKET_NAME).remove([filePath])

      if (error) {
        console.error("❌ Error al eliminar archivo:", error)
        return {
          success: false,
          error: error.message,
        }
      }

      console.log("✅ Archivo eliminado exitosamente")
      return { success: true }
    } catch (error) {
      console.error("❌ Error inesperado al eliminar archivo:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado",
      }
    }
  }

  /**
   * List files for a user
   */
  static async listUserFiles(userId: string): Promise<{
    success: boolean
    files?: any[]
    error?: string
  }> {
    try {
      const supabase = getSupabaseClient()

      const { data, error } = await supabase.storage.from(this.BUCKET_NAME).list(userId, {
        limit: 100,
        sortBy: { column: "created_at", order: "desc" },
      })

      if (error) {
        return {
          success: false,
          error: error.message,
        }
      }

      return {
        success: true,
        files: data || [],
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado",
      }
    }
  }

  /**
   * List files in PodcastCompleto folder for a user
   */
  static async listUserPodcastCompletoFiles(userId: string): Promise<{
    success: boolean
    files?: any[]
    error?: string
  }> {
    try {
      const supabase = getSupabaseClient()
      // Listar archivos en la carpeta PodcastCompleto
      const { data, error } = await supabase.storage.from(this.BUCKET_NAME).list("PodcastCompleto", {
        limit: 100,
        sortBy: { column: "created_at", order: "desc" },
      })
      if (error) {
        return {
          success: false,
          error: error.message,
        }
      }
      // Filtrar archivos que comiencen con el userId
      const filteredFiles = (data || []).filter((file: any) => file.name.startsWith(userId + "_"))
      return {
        success: true,
        files: filteredFiles,
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado",
      }
    }
  }

  /**
   * List files in PodcastFinal folder for a user (clips de podcasts)
   */
  static async listUserPodcastFinalFiles(userId: string): Promise<{
    success: boolean
    files?: any[]
    error?: string
  }> {
    try {
      const supabase = getSupabaseClient()
      // Listar archivos en la carpeta PodcastFinal
      const { data, error } = await supabase.storage.from(this.BUCKET_NAME).list("PodcastFinal", {
        limit: 100,
        sortBy: { column: "created_at", order: "desc" },
      })
      if (error) {
        return {
          success: false,
          error: error.message,
        }
      }
      // Filtrar archivos que comiencen con el userId
      const filteredFiles = (data || []).filter((file: any) => file.name.startsWith(userId + "_"))
      return {
        success: true,
        files: filteredFiles,
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado",
      }
    }
  }

  /**
   * Get file info
   */
  static async getFileInfo(filePath: string): Promise<{
    success: boolean
    data?: any
    error?: string
  }> {
    try {
      const supabase = getSupabaseClient()

      const pathParts = filePath.split("/")
      const folder = pathParts.slice(0, -1).join("/")
      const fileName = pathParts[pathParts.length - 1]

      const { data, error } = await supabase.storage.from(this.BUCKET_NAME).list(folder, {
        search: fileName,
      })

      if (error) {
        return {
          success: false,
          error: error.message,
        }
      }

      const fileInfo = data?.find((file) => file.name === fileName)

      return {
        success: true,
        data: fileInfo,
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado",
      }
    }
  }

  /**
   * Get public URL for a file
   */
  static getPublicUrl(filePath: string): string {
    const supabase = getSupabaseClient()
    const { data } = supabase.storage.from(this.BUCKET_NAME).getPublicUrl(filePath)

    return data.publicUrl
  }

  /**
   * Upload an image file to videodirecto bucket in imagenesdirecto folder
   */
  static async uploadVideoDirectoImage(
    file: File,
    userId: string,
  ): Promise<{
    success: boolean
    url?: string
    path?: string
    error?: string
  }> {
    try {
      console.log("=== SUBIENDO IMAGEN DE VIDEO DIRECTO A SUPABASE ===")
      console.log("Archivo:", {
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)}MB`,
        type: file.type,
      })
      console.log("Usuario ID:", userId)

      const supabase = getSupabaseClient()
      const BUCKET_NAME = "videodirecto"

      // Generate unique filename
      const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
      const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_")
      const fileName = `imagenesdirecto/${userId}_${timestamp}_${sanitizedFileName}`

      console.log("Ruta del archivo en bucket:", fileName)

      // Upload file to videodirecto bucket
      const { data, error } = await supabase.storage.from(BUCKET_NAME).upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      })

      if (error) {
        console.error("❌ Error al subir imagen:", error)

        if (error.message.includes("Bucket not found")) {
          return {
            success: false,
            error: "El bucket 'videodirecto' no se encuentra. Verifica que existe en Supabase Storage.",
          }
        }

        if (error.message.includes("The resource already exists")) {
          return {
            success: false,
            error: "Ya existe un archivo con ese nombre. Intenta subir el archivo nuevamente.",
          }
        }

        return {
          success: false,
          error: `Error al subir imagen: ${error.message}`,
        }
      }

      console.log("✅ Imagen subida exitosamente:", data)

      // Get public URL
      const { data: urlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName)

      if (!urlData.publicUrl) {
        console.error("❌ No se pudo obtener la URL pública")
        return {
          success: false,
          error: "No se pudo obtener la URL pública del archivo",
        }
      }

      console.log("✅ URL pública generada:", urlData.publicUrl)
      console.log("✅ Ruta del archivo:", fileName)

      return {
        success: true,
        url: urlData.publicUrl,
        path: fileName,
      }
    } catch (error) {
      console.error("❌ Error inesperado al subir imagen:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado al subir imagen",
      }
    }
  }

  /**
   * Test bucket connection
   */
  static async testBucketConnection(): Promise<{
    success: boolean
    error?: string
  }> {
    try {
      console.log("=== PROBANDO CONEXIÓN AL BUCKET ===")

      const supabase = getSupabaseClient()

      // Try to list files in the root of the bucket (this should work even if empty)
      const { data, error } = await supabase.storage.from(this.BUCKET_NAME).list("", {
        limit: 1,
      })

      if (error) {
        console.error("❌ Error al conectar con el bucket:", error)
        return {
          success: false,
          error: `Error de conexión: ${error.message}`,
        }
      }

      console.log("✅ Conexión al bucket exitosa")
      return { success: true }
    } catch (error) {
      console.error("❌ Error inesperado al probar conexión:", error)
      return {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado",
      }
    }
  }
}
