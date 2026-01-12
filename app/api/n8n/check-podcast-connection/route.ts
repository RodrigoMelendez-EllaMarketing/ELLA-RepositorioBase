import { NextResponse } from "next/server"

export async function GET() {
  try {
    const n8nUrl = process.env.N8N_PODCAST_WORKFLOW_URL
    const apiKey = process.env.N8N_API_KEY

    if (!n8nUrl || !apiKey) {
      return NextResponse.json({ error: "N8N configuration missing" }, { status: 500 })
    }

    // Simple health check
    const response = await fetch(n8nUrl, {
      method: "HEAD",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    })

    return NextResponse.json({
      connected: response.ok,
      status: response.status,
    })
  } catch (error) {
    console.error("Error checking podcast connection:", error)
    return NextResponse.json({ connected: false, error: "Connection failed" }, { status: 500 })
  }
}
