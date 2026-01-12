"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Mic, Download, ArrowLeft } from "lucide-react"
import { SupabaseStorageService } from "@/lib/services/supabase-storage-service"

export default function PodcastCompletoPlayerPage({ params }: { params: { file: string } }) {
  const router = useRouter()
  const [publicUrl, setPublicUrl] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (params.file) {
      const url = SupabaseStorageService.getPublicUrl(`PodcastCompleto/${params.file}`)
      setPublicUrl(url)
      setLoading(false)
    }
  }, [params.file])

  const isVideo = params.file?.match(/\.(mp4|webm|mov)$/i)
  const isAudio = params.file?.match(/\.(mp3|wav|m4a)$/i)

  return (
    <div className="container mx-auto py-8">
      <Button variant="ghost" onClick={() => router.back()} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" /> Volver
      </Button>
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="truncate flex items-center gap-2">
            <Mic className="h-5 w-5 text-green-600" />
            {params.file.replace(/^.*?_/, "")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-64 flex items-center justify-center">Cargando...</div>
          ) : publicUrl ? (
            <div className="flex flex-col items-center gap-6">
              {isVideo ? (
                <video
                  src={publicUrl}
                  controls
                  className="w-full rounded-lg bg-black"
                  style={{ minHeight: 320 }}
                />
              ) : isAudio ? (
                <audio
                  src={publicUrl}
                  controls
                  className="w-full"
                  style={{ minHeight: 60 }}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-64">
                  <Mic className="h-16 w-16 text-green-600 opacity-60 mb-4" />
                  <span>No se puede reproducir este archivo</span>
                </div>
              )}
              <Button asChild variant="outline">
                <a href={publicUrl} target="_blank" rel="noopener noreferrer" download>
                  <Download className="h-4 w-4 mr-2" /> Descargar
                </a>
              </Button>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-red-500">
              No se pudo obtener el archivo.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
