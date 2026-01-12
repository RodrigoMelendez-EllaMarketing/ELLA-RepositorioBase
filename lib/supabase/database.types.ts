export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          username: string
          password: string
          email: string | null
          avatar_url: string | null
          is_verified: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          username: string
          password: string
          email?: string | null
          avatar_url?: string | null
          is_verified?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          username?: string
          password?: string
          email?: string | null
          avatar_url?: string | null
          is_verified?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      videos: {
        Row: {
          id: string
          user_id: string
          title: string
          url: string | null
          type: "general" | "podcast" | "guion_narrativo" | "noticias"
          status: "pending" | "processing" | "completed" | "ready" | "error"
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          url?: string | null
          type: "general" | "podcast" | "guion_narrativo" | "noticias"
          status?: "pending" | "processing" | "completed" | "ready" | "error"
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          url?: string | null
          type?: "general" | "podcast" | "guion_narrativo" | "noticias"
          status?: "pending" | "processing" | "completed" | "ready" | "error"
          created_at?: string
          updated_at?: string
        }
      }
      video_general_options: {
        Row: {
          id: string
          video_id: string
          titulo: string
          tema_principal: string
          tipo_hook: string
          tono_deseado: string
          audiencia_objetivo: string
          cantidad_clips: string
          formato_narrativo: string
          ubicacion_general: string
          incluir_dialogos: boolean
          duracion_total: string | null
          palabras_prohibidas: string | null
          temas_prohibidos: string | null
          estilo_visual: string
          paleta_color: string
          angulos_camara: string
          efectos_sonido: string
          inspiracion_estetica: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          video_id: string
          titulo: string
          tema_principal: string
          tipo_hook: string
          tono_deseado: string
          audiencia_objetivo: string
          cantidad_clips: string
          formato_narrativo: string
          ubicacion_general: string
          incluir_dialogos?: boolean
          duracion_total?: string | null
          palabras_prohibidas?: string | null
          temas_prohibidos?: string | null
          estilo_visual: string
          paleta_color: string
          angulos_camara: string
          efectos_sonido: string
          inspiracion_estetica?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          video_id?: string
          titulo?: string
          tema_principal?: string
          tipo_hook?: string
          tono_deseado?: string
          audiencia_objetivo?: string
          cantidad_clips?: string
          formato_narrativo?: string
          ubicacion_general?: string
          incluir_dialogos?: boolean
          duracion_total?: string | null
          palabras_prohibidas?: string | null
          temas_prohibidos?: string | null
          estilo_visual?: string
          paleta_color?: string
          angulos_camara?: string
          efectos_sonido?: string
          inspiracion_estetica?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      video_guion_narrativo_options: {
        Row: {
          id: string
          video_id: string
          personaje_principal: string
          movimientos_personaje: string | null
          escenario: string | null
          angulo_camara: string | null
          cantidad_clips: number
          guion_personaje: string
          epoca_tiempo: string | null
          emocion_general: string | null
          con_audio: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          video_id: string
          personaje_principal: string
          movimientos_personaje?: string | null
          escenario?: string | null
          angulo_camara?: string | null
          cantidad_clips?: number
          guion_personaje: string
          epoca_tiempo?: string | null
          emocion_general?: string | null
          con_audio?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          video_id?: string
          personaje_principal?: string
          movimientos_personaje?: string | null
          escenario?: string | null
          angulo_camara?: string | null
          cantidad_clips?: number
          guion_personaje?: string
          epoca_tiempo?: string | null
          emocion_general?: string | null
          con_audio?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      video_podcast_options: {
        Row: {
          id: string
          video_id: string
          hook: string
          b_roll: string
          subtitles: string
          language: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          video_id: string
          hook: string
          b_roll: string
          subtitles: string
          language: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          video_id?: string
          hook?: string
          b_roll?: string
          subtitles?: string
          language?: string
          created_at?: string
          updated_at?: string
        }
      }
      video_noticias_options: {
        Row: {
          id: string
          video_id: string
          fuente_noticias: string
          categoria: string
          region: string
          idioma: string
          duracion_video: number
          incluir_imagenes: boolean
          estilo_presentacion: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          video_id: string
          fuente_noticias: string
          categoria: string
          region: string
          idioma?: string
          duracion_video?: number
          incluir_imagenes?: boolean
          estilo_presentacion: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          video_id?: string
          fuente_noticias?: string
          categoria?: string
          region?: string
          idioma?: string
          duracion_video?: number
          incluir_imagenes?: boolean
          estilo_presentacion?: string
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
