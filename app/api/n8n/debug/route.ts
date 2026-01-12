import { type NextRequest, NextResponse } from "next/server"
import { N8nDiagnosticService } from "@/lib/services/n8n-diagnostic-service"

export async function GET(request: NextRequest) {
  try {
    console.log("=== N8N DEBUG ENDPOINT ===")

    // Get latest diagnostic logs
    const logs = await N8nDiagnosticService.getLatestLogs(20)

    // Check current connection status
    const connectionStatus = await N8nDiagnosticService.checkN8nConnection()

    const debugInfo = {
      timestamp: new Date().toISOString(),
      environment: {
        N8N_WEBHOOK_URL: process.env.N8N_WEBHOOK_URL ? "SET" : "NOT_SET",
        N8N_API_KEY: process.env.N8N_API_KEY ? "SET" : "NOT_SET",
        NODE_ENV: process.env.NODE_ENV,
      },
      connectionStatus,
      recentLogs: logs,
      summary: {
        totalLogs: logs.length,
        successfulLogs: logs.filter((log) => log.success).length,
        failedLogs: logs.filter((log) => !log.success).length,
      },
    }

    console.log("Debug info compiled:", debugInfo)

    return NextResponse.json(debugInfo)
  } catch (error) {
    console.error("Error in debug endpoint:", error)

    return NextResponse.json(
      {
        error: "Error al obtener información de debug",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
