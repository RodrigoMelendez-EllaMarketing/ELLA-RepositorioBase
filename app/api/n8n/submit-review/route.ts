import { NextResponse } from "next/server"

const TARGET_URL = "https://proyectoaiella.app.n8n.cloud/webhook/Video_Narrativo_Resp"

export async function POST(request: Request) {
  try {
    const bodyText = await request.text()
    let payload: any
    try {
      payload = JSON.parse(bodyText)
    } catch {
      return NextResponse.json({ success: false, error: "Invalid JSON body" }, { status: 400 })
    }

    // Inject sensitive assistant id server-side, not from client
    const ID_Assistant = process.env.NEXT_PUBLIC_DUMMY ? undefined : "asst_6ZpJ1F0IVfs7RD83RhGHwiqk"
    const forwardBody = JSON.stringify({
      ...payload,
      ...(ID_Assistant ? { ID_Assistant } : {}),
    })
    // Forward exactly what client sent; expect JSON object with metadata
    const resp = await fetch(TARGET_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: forwardBody,
      cache: "no-store",
    })

    const text = await resp.text()
    if (!resp.ok) {
      return NextResponse.json(
        { success: false, status: resp.status, error: text || "Error from n8n" },
        { status: 502 },
      )
    }

    // Try JSON if possible, else return text
    try {
      const json = JSON.parse(text)
      return NextResponse.json({ success: true, data: json })
    } catch {
      return NextResponse.json({ success: true, data: text })
    }
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "Unexpected error" },
      { status: 500 },
    )
  }
}
