import { type NextRequest, NextResponse } from "next/server"
import { N8nDiagnosticService } from "@/lib/services/n8n-diagnostic-service"

export async function GET(request: NextRequest) {
  try {
    console.log("=== N8N CONNECTION CHECK ===")

    const result = await N8nDiagnosticService.checkN8nConnection()

    console.log("Connection check result:", result)

    return NextResponse.json(result)
  } catch (error) {
    console.error("Error checking N8N connection:", error)

    return NextResponse.json(
      {
        success: false,
        message: "Error al verificar conexión con N8N",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
