import { type NextRequest, NextResponse } from "next/server"
import { N8nGuionNarrativoService } from "@/lib/services/n8n-guion-narrativo-service"

export async function POST(request: NextRequest) {
  try {
    console.log("=== WEBHOOK N8N GUIÓN NARRATIVO COMPLETED ===")

    const body = await request.json()
    console.log("Datos recibidos del webhook:", body)

    const result = await N8nGuionNarrativoService.handleWebhookResponse(body)

    if (!result.success) {
      console.error("Error al procesar webhook:", result.error)
      return NextResponse.json({ success: false, error: result.error }, { status: 400 })
    }

    console.log("✅ Webhook procesado exitosamente")

    return NextResponse.json({
      success: true,
      message: "Webhook procesado correctamente",
    })
  } catch (error) {
    console.error("Error en webhook guión narrativo:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Error interno del servidor",
      },
      { status: 500 },
    )
  }
}
