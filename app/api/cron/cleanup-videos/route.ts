import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = createClient();

    // Definir tiempo límite (ej: videos creados hace más de 30 minutos que siguen pending/processing)
    const timeLimit = new Date(Date.now() - 30 * 60 * 1000).toISOString();

    // Opción A: Marcar como fallidos (Recomendado para que el usuario sepa que falló)
    const { error, count } = await supabase
      .from("videos")
      .update({ status: "failed" })
      .in("status", ["pending", "processing"])
      .lt("created_at", timeLimit); // "lt" es Less Than (menor que)

    /* // Opción B: Borrarlos directamente (Si prefieres ahorrar espacio a lo bestia)
    // const { error, count } = await supabase
    //   .from("videos")
    //   .delete()
    //   .in("status", ["pending", "processing"])
    //   .lt("created_at", timeLimit);
    */

    if (error) throw error;

    return NextResponse.json({ 
      success: true, 
      message: `Se limpiaron ${count} videos estancados.` 
    });

  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
