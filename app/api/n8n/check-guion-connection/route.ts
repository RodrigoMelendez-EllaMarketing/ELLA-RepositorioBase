import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    console.log("=== CHECKING GUION NARRATIVO N8N CONNECTION ===")

    // Use the general workflow URL for guion narrativo
    const n8nUrl = process.env.N8N_WORKFLOW_URL || process.env.N8N_NEWS_WORKFLOW_URL
    const apiKey = process.env.N8N_API_KEY

    console.log("N8N Configuration:", {
      url: n8nUrl ? "✅ URL configured" : "❌ URL missing",
      apiKey: apiKey ? "✅ API Key configured" : "❌ API Key missing",
    })

    if (!n8nUrl || !apiKey) {
      return NextResponse.json({
        success: false,
        error: "N8N configuration missing",
        details: {
          url: !n8nUrl ? "N8N_WORKFLOW_URL not configured" : "OK",
          apiKey: !apiKey ? "N8N_API_KEY not configured" : "OK",
        },
      })
    }

    // Send a test payload to check connection
    const testPayload = {
      test: true,
      type: "guion_narrativo_connection_test",
      timestamp: new Date().toISOString(),
    }

    console.log("🚀 Testing connection to:", n8nUrl)

    const response = await fetch(n8nUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(testPayload),
    })

    console.log("📊 N8N Response Status:", response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error("❌ N8N Connection Error:", {
        status: response.status,
        statusText: response.statusText,
        error: errorText,
      })

      return NextResponse.json({
        success: false,
        error: `N8N connection failed: ${response.status} - ${response.statusText}`,
        details: errorText,
        url: n8nUrl,
      })
    }

    const result = await response.json()
    console.log("✅ N8N Connection successful")

    return NextResponse.json({
      success: true,
      message: "N8N connection successful",
      data: result,
      url: n8nUrl,
    })
  } catch (error) {
    console.error("💥 Error checking N8N connection:", error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown connection error",
    })
  }
}
