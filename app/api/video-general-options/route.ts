import { getAuthenticatedUser } from "@/lib/api/auth";
import { NextResponse } from "next/server";
import { N8nService } from "@/lib/services/n8n-service";

export async function POST(request: Request) {
  const auth = await getAuthenticatedUser(request);
  if (!auth) return NextResponse.json({ success: false, error: "No autorizado" }, { status: 401 });
  const { supabase, user } = auth;

  const body = await request.json();
  const { video_id, ...options } = body;

  // Lista de campos válidos según la tabla
  const validFields = [
    "titulo", "tema_principal", "tipo_hook", "tono_deseado", "audiencia_objetivo", "cantidad_clips",
    "formato_narrativo", "ubicacion_general", "incluir_dialogos", "duracion_total", "palabras_prohibidas",
    "temas_prohibidos", "estilo_visual", "paleta_color", "angulos_camara", "efectos_sonido", "inspiracion_estetica",
    "estilo_dialogo"
  ];

  // Filtrar solo los campos válidos
  const filteredOptions = Object.fromEntries(
    Object.entries(options).filter(([key]) => validFields.includes(key))
  );

  // Procesar campos tipo select con opción 'otro'
  const processedOptions = {
    ...filteredOptions,
    tipo_hook: filteredOptions.tipo_hook === "otro" ? options.tipo_hook_custom || "" : filteredOptions.tipo_hook,
    tono_deseado: filteredOptions.tono_deseado === "otro" ? options.tono_deseado_custom || "" : filteredOptions.tono_deseado,
    audiencia_objetivo: filteredOptions.audiencia_objetivo === "otro" ? options.audiencia_objetivo_custom || "" : filteredOptions.audiencia_objetivo,
    cantidad_clips: filteredOptions.cantidad_clips === "otro" ? options.cantidad_clips_custom || "" : filteredOptions.cantidad_clips,
    formato_narrativo: filteredOptions.formato_narrativo === "otro" ? options.formato_narrativo_custom || "" : filteredOptions.formato_narrativo,
    ubicacion_general: filteredOptions.ubicacion_general === "otro" ? options.ubicacion_general_custom || "" : filteredOptions.ubicacion_general,
    estilo_visual: filteredOptions.estilo_visual === "otro" ? options.estilo_visual_custom || "" : filteredOptions.estilo_visual,
    paleta_color: filteredOptions.paleta_color === "otro" ? options.paleta_color_custom || "" : filteredOptions.paleta_color,
    angulos_camara: filteredOptions.angulos_camara === "otro" ? options.angulos_camara_custom || "" : filteredOptions.angulos_camara,
    efectos_sonido: filteredOptions.efectos_sonido === "otro" ? options.efectos_sonido_custom || "" : filteredOptions.efectos_sonido,
  };

  // Log de depuración
  console.log("[DEBUG] Campos procesados para insertar:", processedOptions);

  // Validar datos requeridos
  if (!video_id) {
    console.error("[ERROR] Falta video_id");
    return NextResponse.json({ success: false, error: "Falta video_id" }, { status: 400 });
  }

  // Insertar opciones
  const { error } = await supabase.from("video_general_options").insert({
    video_id,
    ...processedOptions,
  });

  if (error) {
    console.error("[ERROR] al insertar en video_general_options:", error);
    return NextResponse.json({ success: false, error: error.message, details: error }, { status: 500 });
  }

  console.log("[DEBUG] Inserción exitosa en video_general_options para video_id:", video_id);

  // Enviar a n8n
  try {
    // Usar la función centralizada para mapear el payload correctamente
    const n8nPayload = N8nService.mapFormDataToN8nPayload(processedOptions, video_id, user.id);
    const n8nResult = await N8nService.sendToN8n(n8nPayload);
    if (!n8nResult.success) {
      console.warn("[WARN] Error al enviar a n8n:", n8nResult.error);
    } else {
      console.log("[DEBUG] Enviado a n8n correctamente:", n8nResult);
    }
  } catch (n8nError) {
    console.warn("[ERROR] al procesar n8n:", n8nError);
  }

  return NextResponse.json({ success: true });
}
