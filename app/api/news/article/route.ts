import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const url = searchParams.get("url")

    if (!url || typeof url !== "string") {
      return NextResponse.json({ error: "URL es requerida" }, { status: 400 })
    }

    // Validar que sea una URL válida
    try {
      new URL(url)
    } catch {
      return NextResponse.json({ error: "URL inválida" }, { status: 400 })
    }

    // Intentar obtener el contenido de la página
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
      },
      cache: "no-store",
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: "No se pudo obtener el contenido de la noticia" },
        { status: response.status },
      )
    }

    const html = await response.text()

    // Extraer texto básico del HTML
    // Remover scripts, styles, y otros elementos no deseados
    let text = html
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/<noscript[^>]*>[\s\S]*?<\/noscript>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()

    // Intentar extraer contenido de elementos comunes de artículos
    const articleMatch = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i)
    const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)
    const contentMatch = html.match(/<div[^>]*class="[^"]*content[^"]*"[^>]*>([\s\S]*?)<\/div>/i)

    let articleText = text

    if (articleMatch) {
      articleText = articleMatch[1]
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    } else if (mainMatch) {
      articleText = mainMatch[1]
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    } else if (contentMatch) {
      articleText = contentMatch[1]
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
    }

    // Limpiar y formatear el texto
    articleText = articleText
      .replace(/\s+/g, " ")
      .trim()
      .substring(0, 50000) // Limitar a 50k caracteres

    if (!articleText || articleText.length < 100) {
      // Si no se pudo extraer contenido suficiente, devolver el texto completo
      articleText = text.substring(0, 50000)
    }

    return NextResponse.json({
      success: true,
      content: articleText,
      url,
    })
  } catch (error) {
    console.error("[API] Error extracting article:", error)
    return NextResponse.json(
      { error: "Error al extraer el contenido de la noticia" },
      { status: 500 },
    )
  }
}
