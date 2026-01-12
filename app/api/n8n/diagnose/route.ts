import { type NextRequest, NextResponse } from "next/server"
import { N8nDiagnosticService } from "@/lib/services/n8n-diagnostic-service"

export async function POST(request: NextRequest) {
  try {
    console.log("=== N8N DIAGNOSE ENDPOINT ===")

    const body = await request.json()
    const { stage, data, success, error } = body

    if (!stage) {
      return NextResponse.json({ error: "Stage is required" }, { status: 400 })
    }

    // Log the diagnostic event
    const logId = await N8nDiagnosticService.logDiagnostic(
      stage,
      data || {},
      success !== false, // Default to true if not specified
      error,
    )

    console.log(`Diagnostic logged with ID: ${logId}`)

    return NextResponse.json({
      success: true,
      logId,
      message: "Diagnostic event logged successfully",
    })
  } catch (error) {
    console.error("Error in diagnose endpoint:", error)

    return NextResponse.json(
      {
        error: "Error al registrar diagnóstico",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = Number.parseInt(searchParams.get("limit") || "10")

    const logs = await N8nDiagnosticService.getLatestLogs(limit)

    return NextResponse.json({
      logs,
      count: logs.length,
    })
  } catch (error) {
    console.error("Error getting diagnostic logs:", error)

    return NextResponse.json(
      {
        error: "Error al obtener logs de diagnóstico",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
