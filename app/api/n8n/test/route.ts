import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    // Get the request body
    const body = await request.json()
    console.log("Testing n8n workflow with data:", JSON.stringify(body))

    // Get the n8n workflow URL and API key from environment variables
    const n8nUrl = process.env.NEXT_PUBLIC_N8N_WORKFLOW_URL || process.env.N8N_WORKFLOW_URL
    const apiKey = process.env.N8N_API_KEY

    if (!n8nUrl) {
      console.error("N8N_WORKFLOW_URL not configured")
      return NextResponse.json(
        {
          success: false,
          error: "URL del workflow de n8n no configurada",
        },
        { status: 500 },
      )
    }

    if (!apiKey) {
      console.error("N8N_API_KEY not configured")
      return NextResponse.json(
        {
          success: false,
          error: "Clave API de n8n no configurada",
        },
        { status: 500 },
      )
    }

    // Preparar un payload mínimo para probar el workflow
    const testPayload = {
      title: body.title || "Test workflow",
      topic: body.topic || "Test",
      hook: body.hook || "Test",
      format: body.format || "Test",
      duration: body.duration || "60s",
      requestId: body.requestId || `test-${Date.now()}`,
      timestamp: new Date().toISOString(),
    }

    console.log("Sending test request to n8n:", n8nUrl)

    // Enviar la solicitud a n8n
    const n8nResponse = await fetch(n8nUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify(testPayload),
    })

    const responseText = await n8nResponse.text()
    console.log(`Response from n8n (${n8nResponse.status}):`, responseText)

    // Si la respuesta no es exitosa, devolver un error
    if (!n8nResponse.ok) {
      let errorMessage = "Error al probar el workflow de n8n"

      try {
        const errorData = JSON.parse(responseText)
        if (errorData.message) {
          errorMessage = errorData.message
        }
        if (errorData.hint) {
          errorMessage += " " + errorData.hint
        }
      } catch (e) {
        // Si no se puede parsear el JSON, usar el texto completo
        errorMessage += " " + responseText
      }

      return NextResponse.json(
        {
          success: false,
          error: errorMessage,
          status: n8nResponse.status,
        },
        { status: 500 },
      )
    }

    // Intentar parsear la respuesta como JSON
    try {
      const responseData = JSON.parse(responseText)
      return NextResponse.json({
        success: true,
        data: responseData,
        message: "Workflow de n8n probado con éxito",
      })
    } catch (e) {
      // Si no se puede parsear como JSON, devolver el texto como respuesta
      return NextResponse.json({
        success: true,
        data: responseText,
        message: "Workflow de n8n probado con éxito (respuesta en texto plano)",
      })
    }
  } catch (error: any) {
    console.error("Error al probar el workflow de n8n:", error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Error inesperado al probar el workflow de n8n",
      },
      { status: 500 },
    )
  }
}
