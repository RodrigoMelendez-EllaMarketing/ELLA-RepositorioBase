import { NextResponse } from "next/server"
import { SupabaseStorageService } from "@/lib/services/supabase-storage-service"

export async function GET() {
  try {
    console.log("=== PROBANDO CONEXIÓN AL BUCKET 'videospodcast' ===")

    const result = await SupabaseStorageService.verifyBucketExists()

    return NextResponse.json({
      success: result.success,
      bucketExists: result.exists,
      message: result.exists
        ? "✅ Bucket 'videospodcast' existe y es accesible"
        : "❌ Bucket 'videospodcast' no existe o no es accesible",
      error: result.error,
    })
  } catch (error) {
    console.error("Error al probar bucket:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Error inesperado",
      },
      { status: 500 },
    )
  }
}
