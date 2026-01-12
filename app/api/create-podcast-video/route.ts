import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import { getAuthenticatedUser } from "@/lib/api/auth";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

export async function POST(request: NextRequest) {
  const auth = await getAuthenticatedUser(request);
  if (!auth) return new Response(JSON.stringify({ success: false, error: "No autorizado" }), { status: 401 });
  const { supabase, user } = auth;

  try {
    console.log("=== CREANDO VIDEO PODCAST ===")

    const body = await request.json()
    const {
      titulo_del_video,
      fileUrl,
      filePath,
      fileName,
      fileSize,
      fileType,
      enfoquedevideo,
      filtroPalabras,
      duracionDeseada,
      resolucionDeseada,

      // Subtítulos automáticos
      usar_subtitulos_automaticos,
    } = body

   

    // Helper function to convert string booleans to actual booleans
    const convertToBoolean = (value: any): boolean | null => {
      if (value === null || value === undefined) return null;
      if (typeof value === 'boolean') return value;
      if (typeof value === 'string') {
        const lowerValue = value.toLowerCase().trim();
        if (lowerValue === 'sí' || lowerValue === 'si' || lowerValue === 'yes' || lowerValue === 'true' || lowerValue === '1') {
          return true;
        }
        if (lowerValue === 'no' || lowerValue === 'false' || lowerValue === '0') {
          return false;
        }
      }
      return null;
    };

    // Helper function to convert string numbers to integers
    const convertToInteger = (value: any): number | null => {
      if (value === null || value === undefined || value === '') return null;
      const parsed = parseInt(value, 10);
      return isNaN(parsed) ? null : parsed;
    };

    // Helper function to convert file size to bigint
    const convertToFileSize = (value: any): number | null => {
      if (value === null || value === undefined || value === '') return null;
      if (typeof value === 'number') return value;
      if (typeof value === 'string') {
        const parsed = parseInt(value, 10);
        return isNaN(parsed) ? null : parsed;
      }
      return null;
    };

    console.log("Datos recibidos:", {
      userId: user.id,
      titulo_del_video,
      fileUrl: fileUrl ? "✅ Presente" : "❌ Faltante",
      filePath,
      fileName,
      fileSize,
      fileType,
      edicionAutomatica: "Eliminado",
    })

    // Validate required fields
    if (!user.id || !titulo_del_video || !fileUrl) {
      return NextResponse.json(
        {
          success: false,
          error: "Faltan campos requeridos",
        },
        { status: 400 },
      )
    }

    // Create video record in database
    const { data: videoData, error: videoError } = await supabase
      .from("videos")
      .insert({
        user_id: user.id,
        title: titulo_del_video.trim(),
        status: "pending",
        type: "podcast",
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (videoError) {
      console.error("❌ Error al crear video:", videoError)
      return NextResponse.json(
        {
          success: false,
          error: `Error al crear video: ${videoError.message}`,
        },
        { status: 500 },
      )
    }

    console.log("✅ Video creado:", videoData)

    // Create podcast options record with proper data type conversions
    const { data: optionsData, error: optionsError } = await supabase
      .from("video_podcast_options")
      .insert({
        video_id: videoData.id,
        titulo_del_video: titulo_del_video || null,
        file_name: fileName || null,
        file_size: convertToFileSize(fileSize),
        enfoque_video: enfoquedevideo || null,
        filtro_palabras: filtroPalabras || null,
        duracion_deseada: duracionDeseada || null,
        resolucion_deseada: resolucionDeseada || null,

        usar_subtitulos_automaticos: convertToBoolean(usar_subtitulos_automaticos),
        created_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (optionsError) {
      console.error("❌ Error al crear opciones de podcast:", optionsError)

      // Clean up video record if options creation fails
      await supabase.from("videos").delete().eq("id", videoData.id)

      return NextResponse.json(
        {
          success: false,
          error: `Error al crear opciones de podcast: ${optionsError.message}`,
        },
        { status: 500 },
      )
    }

    console.log("✅ Opciones de podcast creadas:", optionsData)

    // Enviar a N8N
    try {
      console.log("📤 Enviando a N8N...")
      const n8nUrl = process.env.N8N_WEBHOOK_URL_PODCAST || process.env.N8N_WEBHOOK_URL
      if (!n8nUrl) {
        console.error("[API PODCAST] N8N_WEBHOOK_URL_PODCAST no está definida (ni fallback)")
      }
      const n8nResponse = await fetch(n8nUrl!, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          videoId: videoData.id,
          ID_Assistant: "asst_BScQ3ZBCgSYB1VvhNpPeUkjG",
          userId: user.id,
          user_Id: user.id,
          titulo_del_video,
          fileName,
          fileSize: convertToFileSize(fileSize),
          enfoquedevideo,
          filtroPalabras,
          duracionDeseada,
          resolucionDeseada,
          usar_subtitulos_automaticos: convertToBoolean(usar_subtitulos_automaticos), 
        }),
      })
      if (n8nResponse.ok) {
        console.log("✅ Enviado a N8N exitosamente")
      } else {
        console.warn("⚠️ N8N no respondió correctamente, pero el video fue creado")
      }
    } catch (n8nError) {
      console.warn("⚠️ Error al enviar a N8N (no crítico):", n8nError)
    }

    return NextResponse.json({
      success: true,
      data: {
        videoId: videoData.id,
        message: "Video creado exitosamente",
      },
    })
  } catch (error) {
    console.error("❌ Error inesperado:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado del servidor",
      },
      { status: 500 },
    )
  }
}
