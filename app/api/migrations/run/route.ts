import { type NextRequest, NextResponse } from "next/server"
import { executeMigration } from "@/lib/utils/execute-migration"

export async function POST(request: NextRequest) {
  try {
    const { migrationFile } = await request.json()

    if (!migrationFile) {
      return NextResponse.json({ success: false, error: "Migration file is required" }, { status: 400 })
    }

    console.log(`Executing migration: ${migrationFile}`)

    const result = await executeMigration(migrationFile)

    if (result.success) {
      return NextResponse.json({
        success: true,
        message: `Migration ${migrationFile} executed successfully`,
        details: result.details,
      })
    } else {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 })
    }
  } catch (error) {
    console.error("Error executing migration:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Failed to execute migration: " + (error instanceof Error ? error.message : String(error)),
      },
      { status: 500 },
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: "Migration API endpoint",
    usage: "POST with { migrationFile: 'filename.sql' }",
  })
}
