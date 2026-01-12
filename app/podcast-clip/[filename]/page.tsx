"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft, Download, Play, Clock, Calendar, Video } from "lucide-react"
import { SupabaseStorageService } from "@/lib/services/supabase-storage-service"

interface PodcastClipFile {
  name: string;
  id?: string;
  created_at?: string;
  last_accessed_at?: string;
  updated_at?: string;
  metadata?: any;
}

export default function PodcastClipPage() {
  const params = useParams()
  const router = useRouter()
  const [file, setFile] = useState<PodcastClipFile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const filename = decodeURIComponent(params.filename as string)

  useEffect(() => {
    async function fetchClipDetails() {
      if (!filename) {
        setError("Nombre de archivo no válido")
        setLoading(false)
        return
      }

      try {
        // Obtener información del archivo
        const result = await SupabaseStorageService.getFileInfo(`PodcastFinal/${filename}`)
        
        if (result.success && result.data) {
          setFile({
            name: filename,
            ...result.data
          })
        } else {
          setError("Clip de podcast no encontrado")
        }
      } catch (err) {
        console.error("Error al cargar el clip:", err)
        setError("Error al cargar el clip de podcast")
      } finally {
        setLoading(false)
      }
    }

    fetchClipDetails()
  }, [filename])

  const getPublicUrl = () => {
    return SupabaseStorageService.getPublicUrl(`PodcastFinal/${filename}`)
  }

  const getDisplayName = () => {
    if (!filename) return "Clip de Podcast"
    // Extraer el nombre del clip del nombre del archivo (remover userId y hash)
    return filename.replace(/^.*?_/, "").replace(/_[a-f0-9-]+\./, ".")
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-"
    const date = new Date(dateString)
    return date.toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    })
  }

  const handleDownload = () => {
    const link = document.createElement('a')
    link.href = getPublicUrl()
    link.download = getDisplayName()
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (loading) {
    return (
      <div className="container mx-auto py-8">
        <div className="mb-6">
          <Skeleton className="h-10 w-32" />
        </div>
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Skeleton className="aspect-video w-full rounded-lg" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || !file) {
    return (
      <div className="container mx-auto py-8">
        <Button variant="ghost" onClick={() => router.back()} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver
        </Button>
        <Card>
          <CardContent className="py-8">
            <div className="text-center">
              <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Error</h2>
              <p className="text-muted-foreground">{error || "Clip de podcast no encontrado"}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header con botón de volver */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Clip de Podcast</h1>
          <p className="text-muted-foreground">Detalles y reproducción del clip</p>
        </div>
      </div>

      {/* Video Player */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">{getDisplayName()}</CardTitle>
          <CardDescription className="flex items-center gap-4">
            <span className="flex items-center">
              <Calendar className="w-4 h-4 mr-1" />
              Creado: {formatDate(file.created_at)}
            </span>
            {file.metadata?.duration && (
              <span className="flex items-center">
                <Clock className="w-4 h-4 mr-1" />
                Duración: {file.metadata.duration}
              </span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden mb-4">
            <video
              controls
              className="w-full h-full"
              preload="metadata"
            >
              <source src={getPublicUrl()} type="video/mp4" />
              Tu navegador no soporta la reproducción de video.
            </video>
          </div>
          
          {/* Información adicional */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
            <div>
              <h4 className="font-medium mb-2">Información del archivo</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                <div><span className="font-medium">Nombre:</span> {getDisplayName()}</div>
                <div><span className="font-medium">Tipo:</span> Clip de Podcast</div>
                <div><span className="font-medium">Formato:</span> MP4</div>
                {file.metadata?.size && (
                  <div><span className="font-medium">Tamaño:</span> {(file.metadata.size / (1024 * 1024)).toFixed(2)} MB</div>
                )}
              </div>
            </div>
            <div>
              <h4 className="font-medium mb-2">Fechas</h4>
              <div className="space-y-1 text-sm text-muted-foreground">
                <div><span className="font-medium">Creado:</span> {formatDate(file.created_at)}</div>
                <div><span className="font-medium">Actualizado:</span> {formatDate(file.updated_at)}</div>
                {file.last_accessed_at && (
                  <div><span className="font-medium">Último acceso:</span> {formatDate(file.last_accessed_at)}</div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Acciones */}
      <Card>
        <CardHeader>
          <CardTitle>Acciones</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <Button 
              variant="default" 
              className="flex items-center gap-2"
              onClick={handleDownload}
            >
              <Download className="h-4 w-4" />
              Descargar Clip
            </Button>
            <Button 
              variant="outline" 
              className="flex items-center gap-2"
              asChild
            >
              <a
                href={getPublicUrl()}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Play className="h-4 w-4" />
                Abrir en nueva pestaña
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
