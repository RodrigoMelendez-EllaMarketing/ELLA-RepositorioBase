// Servicio para validar datos de video antes de guardar

export interface VideoGeneralFormData {
  titulo: string
  tema_principal: string
  tipo_hook: string
  tono_deseado: string
  audiencia_objetivo: string
  cantidad_clips: string
  formato_narrativo: string
  ubicacion_general: string
  incluir_dialogos: boolean | string
  palabras_prohibidas?: string
  temas_prohibidos?: string
  estilo_visual: string
  paleta_color: string
  angulos_camara: string
  efectos_sonido: string
  inspiracion_estetica?: string
  duracion_total?: string
}

export class VideoValidationService {
  // Campos requeridos para video general
  private static requiredFields = [
    "titulo",
    "tema_principal",
    "tipo_hook",
    "tono_deseado",
    "audiencia_objetivo",
    "cantidad_clips",
    "formato_narrativo",
    "ubicacion_general",
    "estilo_visual",
    "paleta_color",
    "angulos_camara",
    "efectos_sonido",
  ]

  // Validar que todos los campos requeridos estén presentes
  static validateGeneralVideoData(data: any): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    // Verificar campos requeridos
    this.requiredFields.forEach((field) => {
      if (!data[field] || data[field].trim() === "") {
        errors.push(`El campo ${field} es requerido`)
      }
    })

    // Validaciones específicas
    if (data.cantidad_clips && (isNaN(Number(data.cantidad_clips)) || Number(data.cantidad_clips) < 1)) {
      errors.push("La cantidad de clips debe ser un número mayor a 0")
    }

    return {
      isValid: errors.length === 0,
      errors,
    }
  }

  // Limpiar y normalizar datos
  static sanitizeGeneralVideoData(data: any): VideoGeneralFormData {
    const sanitized: any = {}

    // Limpiar strings
    Object.keys(data).forEach((key) => {
      if (typeof data[key] === "string") {
        sanitized[key] = data[key].trim()
      } else {
        sanitized[key] = data[key]
      }
    })

    // Convertir incluir_dialogos a boolean
    if (typeof sanitized.incluir_dialogos === "string") {
      sanitized.incluir_dialogos =
        sanitized.incluir_dialogos === "true" ||
        sanitized.incluir_dialogos === "si" ||
        sanitized.incluir_dialogos === "1"
    } else {
      sanitized.incluir_dialogos = Boolean(sanitized.incluir_dialogos)
    }

    // Asegurar que cantidad_clips sea string
    if (sanitized.cantidad_clips) {
      sanitized.cantidad_clips = String(sanitized.cantidad_clips)
    }

    // Calcular duración si no está presente
    if (!sanitized.duracion_total && sanitized.cantidad_clips) {
      const clips = Number(sanitized.cantidad_clips) || 1
      sanitized.duracion_total = `${clips * 8}s`
    }

    return sanitized as VideoGeneralFormData
  }

  // Preparar datos para la tabla videos
  static prepareVideoTableData(videoId: string, userId: string, title: string, options: VideoGeneralFormData) {
    return {
      id: videoId,
      user_id: userId,
      title: title,
      type: "general",
      status: "processing",
      url: `/api/videos/${videoId}`,
      thumbnail_url: `/placeholder.svg?height=200&width=320&text=${encodeURIComponent(title)}`,
      file_name: `${title.replace(/\s+/g, "_")}.mp4`,
      file_size: 0,
      file_type: "video/mp4",
      file_url: `/api/videos/${videoId}/download`,
      duration: options.duracion_total || "30s",
      resolution: "1080p",
      format: "MP4",
      created_at: new Date().toISOString(),
    }
  }

  // Preparar datos para la tabla video_general_options
  static prepareVideoOptionsTableData(videoId: string, options: VideoGeneralFormData) {
    return {
      id: crypto.randomUUID(),
      video_id: videoId,
      titulo: options.titulo,
      tema_principal: options.tema_principal,
      tipo_hook: options.tipo_hook,
      tono_deseado: options.tono_deseado,
      audiencia_objetivo: options.audiencia_objetivo,
      cantidad_clips: options.cantidad_clips,
      formato_narrativo: options.formato_narrativo,
      ubicacion_general: options.ubicacion_general,
      incluir_dialogos: options.incluir_dialogos,
      duracion_total: options.duracion_total,
      palabras_prohibidas: options.palabras_prohibidas || null,
      temas_prohibidos: options.temas_prohibidos || null,
      estilo_visual: options.estilo_visual,
      paleta_color: options.paleta_color,
      angulos_camara: options.angulos_camara,
      efectos_sonido: options.efectos_sonido,
      inspiracion_estetica: options.inspiracion_estetica || null,
    }
  }
}
