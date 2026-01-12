"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ArrowLeft, Download, Play, Clock, User, Calendar, Film, Share2, Trash2 } from "lucide-react"
import { supabase } from "@/lib/supabase/client"
import AutomatedNoteDetails from "@/components/automated-note-details"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { VideoContinuidadDialog } from "@/components/video-continuidad-dialog"
import { VideoGuionContinuidadDialog } from "@/components/video-guion-continuidad-dialog"
import { toast } from "sonner"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
//Nuevo codigo Rodrigo

interface Video {
  id: string
  title: string
  url: string | null
  type: string
  status: string
  created_at: string
  updated_at: string
  user_id: string
  options?: any
}

async function getVideo(videoId: string): Promise<Video | null> {
  try {
    // Buscar en la tabla principal de videos
    const { data: video, error: videoError } = await supabase.from("videos").select("*").eq("id", videoId).maybeSingle()

    if (videoError) {
      console.error("Error al obtener el video:", videoError)
      return null
    }

    if (!video) {
      console.log("Video no encontrado")
      return null
    }

    // Buscar opciones seg煤n el tipo de video
    let options = null
    try {
      switch (video.type) {
        case "general":
          const { data: generalOptions } = await supabase
            .from("video_general_options")
            .select("*")
            .eq("video_id", videoId)
            .maybeSingle()
          options = generalOptions
          break

        case "podcast":
          const { data: podcastOptions } = await supabase
            .from("video_podcast_options")
            .select("*")
            .eq("video_id", videoId)
            .maybeSingle()
          options = podcastOptions
          break

        case "guion_narrativo":
          const { data: guionOptions } = await supabase
            .from("video_guion_narrativo_options")
            .select("*")
            .eq("video_id", videoId)
            .maybeSingle()
          options = guionOptions
          break

        case "noticias":
          const { data: noticiasOptions } = await supabase
            .from("video_noticias_options")
            .select("*")
            .eq("video_id", videoId)
            .maybeSingle()
          options = noticiasOptions
          break

        case "video_directo":
          const { data: directoOptions } = await supabase
            .from("video_directo_options")
            .select("*")
            .eq("video_id", videoId)
            .maybeSingle()
          options = directoOptions
          break

        default:
          console.log(`Tipo de video no reconocido: ${video.type}`)
          break
      }
    } catch (error) {
      console.warn(`Error al obtener opciones para video ${videoId}:`, error)
    }

    return { ...video, options }
  } catch (error) {
    console.error("Error inesperado al obtener el video:", error)
    return null
  }
}

export default function VideoPage() {
  const params = useParams()
  const router = useRouter()
  const [video, setVideo] = useState<Video | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isContinuidadOpen, setIsContinuidadOpen] = useState(false)
  const [isGuionContinuidadOpen, setIsGuionContinuidadOpen] = useState(false)
  // Estados para eliminar
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDirectDownload = async () => {
    if (!video?.url) {
      toast.error("Error", {
        description: "No se encontró la URL del video para descargar.",
      })
      return
    }

    try {
      const response = await fetch(video.url)
      if (!response.ok) {
        throw new Error("Respuesta no v谩lida del servidor de archivos")
      }

      const blob = await response.blob()
      const downloadUrl = window.URL.createObjectURL(blob)

      const link = document.createElement("a")
      link.href = downloadUrl
      link.download = `${video.title || "video"}.mp4`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      window.URL.revokeObjectURL(downloadUrl)
    } catch (error) {
      console.error("Error al descargar el video:", error)
      toast.error("Error", {
        description: "No se pudo iniciar la descarga del video.",
      })
    }
  }

  const handleShare = () => {
    if (!video?.url) {
      toast.error("Error", {
        description: "No se encontró la URL del video para compartir.",
      })
      return
    }

    const shareUrl = video.url

    navigator.clipboard
      .writeText(shareUrl)
      .then(() => {
        toast.success("隆Enlace copiado! 馃敆", {
          description: "La URL del video se ha guardado en tu portapapeles.",
        })
      })
      .catch(() => {
        toast.error("Error", {
          description: "No se pudo copiar el enlace.",
        })
      })
  }

  const handleDelete = async () => {
    if (!video) return
    setIsDeleting(true)
    try {
      const { error } = await supabase.from("videos").delete().eq("id", video.id)
      if (error) throw error
      
      toast.success("Eliminado", { description: "El video se eliminó correctamente" })
      router.push("/dashboard") // Te regresa a la biblioteca
    } catch (error) {
      console.error("Error al eliminar:", error)
      toast.error("Error", { description: "No se pudo eliminar el video" })
    } finally {
      setIsDeleting(false)
      setIsDeleteDialogOpen(false)
    }
  }

  const videoId = params.id as string

  useEffect(() => {
    async function fetchVideo() {
      if (!videoId) {
        setError("ID de video no v谩lido")
        setLoading(false)
        return
      }

      try {
        const videoData = await getVideo(videoId)
        if (videoData) {
          setVideo(videoData)
        } else {
          setError("Video no encontrado")
        }
      } catch (err) {
        console.error("Error al cargar el video:", err)
        setError("Error al cargar el video")
      } finally {
        setLoading(false)
      }
    }

    fetchVideo()
  }, [videoId])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500"
      case "processing":
        return "bg-yellow-500"
      case "failed":
        return "bg-red-500"
      default:
        return "bg-gray-500"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Completado"
      case "processing":
        return "Procesando"
      case "failed":
        return "Fallido"
      default:
        return "Desconocido"
    }
  }

  const getTypeText = (type: string) => {
    switch (type) {
      case "general":
        return "Video General"
      case "podcast":
        return "Podcast"
      case "guion_narrativo":
        return "Guión Narrativo"
      case "noticias":
        return "Noticias"
      case "video_directo":
        return "Video Directo"
      default:
        return "Desconocido"
    }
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
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (error || !video) {
    return (
      <div className="container mx-auto py-8">
        <Button variant="ghost" onClick={() => router.back()} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Volver
        </Button>
        <Card>
          <CardContent className="py-8">
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2">Error</h2>
              <p className="text-muted-foreground">{error || "Video no encontrado"}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Si es una nota automatizada, mostrar la vista específica para notas
  if (video.type === "noticias" || video.type === "automated_note" || video.type === "note") {
    return (
      <AutomatedNoteDetails
        id={video.id}
        title={video.title}
        type={video.type}
        status={video.status}
        created_at={video.created_at}
        user_id={video.user_id}
        options={video.options}
        onBack={() => router.back()}
      />
    )
  }

  // Si es un video, mostrar la vista normal de video
  return (
    <div className="container mx-auto py-8">
      <Button variant="ghost" onClick={() => router.back()} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Volver
      </Button>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl">{video.title}</CardTitle>
                <CardDescription className="mt-2">
                  <div className="flex items-center gap-4 text-sm">
                    <span className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      ID: {video.user_id}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(video.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{getTypeText(video.type)}</Badge>
                <Badge className={getStatusColor(video.status)}>{getStatusText(video.status)}</Badge>
              </div>
            </div>
          </CardHeader>
          
          <CardContent>
            <div className="space-y-6">
              {video.url ? (
                <div className="space-y-4">
                  <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                    <video
                      src={video.url}
                      controls
                      className="w-full rounded-lg aspect-video bg-black"
                      onError={() => setError("No se pudo cargar el video. Verifica la URL o los permisos de acceso.")}
                    >
                      Tu navegador no soporta la reproducción de video.
                    </video>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={handleShare}>
                      <Share2 className="mr-2 h-4 w-4" />
                      Compartir
                    </Button>
                    <Button variant="outline" onClick={handleDirectDownload}>
                      <Download className="mr-2 h-4 w-4" />
                      Descargar
                    </Button>
                    {video.type === "general" && (
                      <Button
                        variant="default"
                        className="flex items-center gap-2 bg-fuchsia-500 hover:bg-fuchsia-600"
                        onClick={() => setIsContinuidadOpen(true)}
                      >
                        <Play className="mr-1 h-4 w-4" />
                        Continuidad
                      </Button>
                    )}
                    {video.type === "guion_narrativo" && (
                      <Button
                        variant="default"
                        className="flex items-center gap-2 bg-fuchsia-500 hover:bg-fuchsia-600"
                        onClick={() => setIsGuionContinuidadOpen(true)}
                      >
                        <Play className="mr-1 h-4 w-4" />
                        Continuidad
                      </Button>
                    )}
                    <Button 
                      variant="destructive" 
                      onClick={() => setIsDeleteDialogOpen(true)}
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Eliminar
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <Clock className="h-12 w-12 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      {video.status === "processing" ? "Video en procesamiento..." : "Video no disponible"}
                    </p>
                  </div>
                </div>
              )}

              {video.options && (
                <div>
                  <h3 className="text-lg font-semibold mb-4">Configuración del Video</h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    {Object.entries(video.options).map(([key, value]) => {
                      // Omitir campos técnicos y valores null
                      if (
                        key === "id" ||
                        key === "video_id" ||
                        key === "created_at" ||
                        key === "updated_at" ||
                        value === null ||
                        value === undefined ||
                        value === "" ||
                        String(value).toUpperCase() === "N/A"
                      ) {
                        return null
                      }

                      // Mapear nombres de campos a nombres más legibles
                      const fieldLabels: Record<string, string> = {
                        titulo: "Título",
                        prompt: "Prompt",
                        image_url: "URL de Imagen",
                        generate_audio: "Generar Audio",
                        aspect_ratio: "Aspect Ratio",
                        resolution: "Resolución",
                        duracion_total: "Duración Total",
                        personaje_principal: "Personaje Principal",
                        movimientos_personaje: "Movimientos del Personaje",
                        escenario: "Escenario",
                        angulo_camara: "ángulo de Cámara",
                        cantidad_clips: "Cantidad de Clips",
                        guion_personaje: "Guión del Personaje",
                        epoca_tiempo: "脡poca/Tiempo",
                        emocion_general: "Emoción General",
                        con_audio: "Con Audio",
                      }

                      const label = fieldLabels[key] || key.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())

                     
                      if (key === "image_url" ) {
                        return null
                      }

                      return (
                        <div key={key} className="space-y-1">
                          <dt className="text-sm font-medium text-muted-foreground">{label}</dt>
                          <dd className="text-sm">
                            {typeof value === "boolean" ? (value ? "Sí" : "No") : String(value)}
                          </dd>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            <Dialog open={isContinuidadOpen} onOpenChange={setIsContinuidadOpen}>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Film className="h-4 w-4" />
                    Continuidad - {video.title}
                  </DialogTitle>
                  <DialogDescription>
                    Genera una nueva versión o continuación de tu video general usando un nuevo prompt.
                  </DialogDescription>
                </DialogHeader>
                <VideoContinuidadDialog video={video} onClose={() => setIsContinuidadOpen(false)} />
              </DialogContent>
            </Dialog>
            <Dialog open={isGuionContinuidadOpen} onOpenChange={setIsGuionContinuidadOpen}>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Film className="h-4 w-4" />
                    Continuidad - {video.title}
                  </DialogTitle>
                  <DialogDescription>
                    Genera una nueva versión o continuación de tu video guion narrativo usando un nuevo prompt.
                  </DialogDescription>
                </DialogHeader>
                <VideoGuionContinuidadDialog video={video} onClose={() => setIsGuionContinuidadOpen(false)} />
              </DialogContent>
            </Dialog>
            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>驴Est谩s seguro?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta acción no se puede deshacer. Esto eliminar谩 permanentemente el video y todos sus datos asociados.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                    {isDeleting ? "Eliminando..." : "Eliminar"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
