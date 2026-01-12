import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const data = await request.json()

    const n8nUrl = process.env.N8N_PODCAST_WORKFLOW_URL
    const apiKey = process.env.N8N_API_KEY

    if (!n8nUrl || !apiKey) {
      return NextResponse.json({ error: "N8N configuration missing" }, { status: 500 })
    }

    const response = await fetch(n8nUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      throw new Error(`N8N API error: ${response.status}`)
    }

    const result = await response.json()
    return NextResponse.json(result)
  } catch (error) {
    console.error("Error in send-podcast route:", error)
    return NextResponse.json({ error: "Failed to send podcast data" }, { status: 500 })
  }
}
