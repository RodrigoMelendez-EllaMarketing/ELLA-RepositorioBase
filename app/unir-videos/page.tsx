"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useUserStore } from "@/lib/store/user-store"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Clock, Calendar, Video, Mic, FileText, Newspaper, Loader2 } from "lucide-react"
import { getUserVideosWithOptions } from "@/lib/services/video-service"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { supabase } from "@/lib/supabase/client"

interface VideoWithOptions {
  id: string
  user_id: string
  title: string
  url: string
  thumbnail_url: string
  type: string
  status: string
  file_name: string
  file_size: number
  file_type: string
  file_url: string
  duration: string
  resolution: string
  format: string
  created_at: string
  options?: any
}

export default function UnirVideosPage() {
  const router = useRouter()
  const { isAuthenticated, user } = useUserStore()
  const [videos, setVideos] = useState<VideoWithOptions[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedVideo1, setSelectedVideo1] = useState<string>("")
  const [selectedVideo2, setSelectedVideo2] = useState<string>("")
  const [isUniting, setIsUniting] = useState(false)

  // Redirigir si no está autenticado
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth")
    }
  }, [isAuthenticated, router])

  // Cargar videos de la biblioteca
  useEffect(() => {
    async function fetchVideos() {
      if (!user?.id) return

      try {
        setLoading(true)
        const result = await getUserVideosWithOptions(user.id)

        if (result.success && result.videos) {
          // Filtrar solo videos completados, excluyendo los de tipo "noticias" (notas automatizadas)
          const completedVideos = result.videos.filter(
            (video: VideoWithOptions) => 
              video.status === "completed" && 
              video.type !== "noticias"
          )
          setVideos(completedVideos)
        }
      } catch (error) {
        console.error("Error fetching videos:", error)
      } finally {
        setLoading(false)
      }
    }

    if (isAuthenticated && user?.id) {
      fetchVideos()
    }
  }, [isAuthenticated, user?.id])

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "general":
        return <Video className="h-4 w-4" />
      case "podcast":
        return <Mic className="h-4 w-4" />
      case "guion_narrativo":
        return <FileText className="h-4 w-4" />
      case "noticias":
        return <Newspaper className="h-4 w-4" />
      default:
        return <Video className="h-4 w-4" />
    }
  }

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "general":
        return "Video General"
      case "podcast":
        return "Video Podcast"
      case "guion_narrativo":
        return "Video Guión Narrativo"
      case "noticias":
        return "Automatización Noticias"
      default:
        return type
    }
  }

  const getSelectedVideo1 = () => {
    return videos.find((v) => v.id === selectedVideo1)
  }

  const getSelectedVideo2 = () => {
    return videos.find((v) => v.id === selectedVideo2)
  }

  const handleUnirVideos = async () => {
    const video1 = getSelectedVideo1()
    const video2 = getSelectedVideo2()

    if (!video1 || !video2) {
      toast.error("Por favor selecciona ambos videos")
      return
    }

    setIsUniting(true)

    try {
      // Obtener el token de autenticación
      const session = await supabase.auth.getSession()
      const token = session?.data?.session?.access_token

      if (!token) {
        toast.error("No estás autenticado. Por favor inicia sesión.")
        return
      }

      console.log("Enviando solicitud para unir videos:", {
        videoId1: video1.id,
        videoId2: video2.id,
      })

      // Llamar al endpoint del backend
      const response = await fetch("/api/unir-videos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          videoId1: video1.id,
          videoId2: video2.id,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        console.error("Error del servidor:", result)
        throw new Error(result.error || `Error al unir videos: ${response.status}`)
      }

      console.log("Respuesta del servidor:", result)
      toast.success(result.message || "Videos enviados para unir correctamente")

      // Opcional: limpiar selecciones después de enviar
      // setSelectedVideo1("")
      // setSelectedVideo2("")
    } catch (error) {
      console.error("Error al unir videos:", error)
      toast.error(
        error instanceof Error
          ? error.message
          : "Error al unir videos. Por favor intenta de nuevo."
      )
    } finally {
      setIsUniting(false)
    }
  }

  // Mostrar loading mientras verifica autenticación
  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <Card>
        <CardHeader>
          <CardTitle>Unir Videos</CardTitle>
          <CardDescription>
            Selecciona dos videos de tu biblioteca para unirlos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {/* Selector Video 1 */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="video1">Video 1</Label>
              <Select
                value={selectedVideo1}
                onValueChange={setSelectedVideo1}
                disabled={loading}
              >
                <SelectTrigger id="video1" className="w-full">
                  <SelectValue placeholder="Selecciona el primer video" />
                </SelectTrigger>
                <SelectContent>
                  {videos.length === 0 ? (
                    <SelectItem value="no-videos" disabled>
                      {loading ? "Cargando videos..." : "No hay videos disponibles"}
                    </SelectItem>
                  ) : (
                    videos.map((video) => (
                      <SelectItem key={video.id} value={video.id}>
                        {video.title}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Previsualización Video 1 */}
            {selectedVideo1 && getSelectedVideo1() && (
              <Card className="border-2">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">
                    {getSelectedVideo1()?.title}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-2 mt-1">
                    {getTypeIcon(getSelectedVideo1()!.type)}
                    <span>{getTypeLabel(getSelectedVideo1()!.type)}</span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {getSelectedVideo1()?.url || getSelectedVideo1()?.file_url ? (
                    <div className="aspect-video bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                      <video
                        src={getSelectedVideo1()?.url || getSelectedVideo1()?.file_url || ""}
                        controls
                        className="w-full rounded-lg aspect-video bg-black"
                        onError={(e) => {
                          console.error("Error al cargar el video:", e)
                        }}
                      >
                        Tu navegador no soporta la reproducción de video.
                      </video>
                    </div>
                  ) : (
                    <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <Clock className="h-12 w-12 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">
                          Video no disponible
                        </p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{getSelectedVideo1()?.duration || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>
                        {new Date(
                          getSelectedVideo1()!.created_at
                        ).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      {getSelectedVideo1()?.format || "N/A"} •{" "}
                      {getSelectedVideo1()?.resolution || "N/A"}
                    </span>
                    <span>
                      {getSelectedVideo1()?.file_size
                        ? `${(getSelectedVideo1()!.file_size / (1024 * 1024)).toFixed(1)} MB`
                        : "0 MB"}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Selector Video 2 */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="video2">Video 2</Label>
              <Select
                value={selectedVideo2}
                onValueChange={setSelectedVideo2}
                disabled={loading}
              >
                <SelectTrigger id="video2" className="w-full">
                  <SelectValue placeholder="Selecciona el segundo video" />
                </SelectTrigger>
                <SelectContent>
                  {videos.length === 0 ? (
                    <SelectItem value="no-videos" disabled>
                      {loading ? "Cargando videos..." : "No hay videos disponibles"}
                    </SelectItem>
                  ) : (
                    videos.map((video) => (
                      <SelectItem key={video.id} value={video.id}>
                        {video.title}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* Previsualización Video 2 */}
            {selectedVideo2 && getSelectedVideo2() && (
              <Card className="border-2">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">
                    {getSelectedVideo2()?.title}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-2 mt-1">
                    {getTypeIcon(getSelectedVideo2()!.type)}
                    <span>{getTypeLabel(getSelectedVideo2()!.type)}</span>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {getSelectedVideo2()?.url || getSelectedVideo2()?.file_url ? (
                    <div className="aspect-video bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                      <video
                        src={getSelectedVideo2()?.url || getSelectedVideo2()?.file_url || ""}
                        controls
                        className="w-full rounded-lg aspect-video bg-black"
                        onError={(e) => {
                          console.error("Error al cargar el video:", e)
                        }}
                      >
                        Tu navegador no soporta la reproducción de video.
                      </video>
                    </div>
                  ) : (
                    <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <Clock className="h-12 w-12 mx-auto mb-2 text-muted-foreground" />
                        <p className="text-sm text-muted-foreground">
                          Video no disponible
                        </p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{getSelectedVideo2()?.duration || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>
                        {new Date(
                          getSelectedVideo2()!.created_at
                        ).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      {getSelectedVideo2()?.format || "N/A"} •{" "}
                      {getSelectedVideo2()?.resolution || "N/A"}
                    </span>
                    <span>
                      {getSelectedVideo2()?.file_size
                        ? `${(getSelectedVideo2()!.file_size / (1024 * 1024)).toFixed(1)} MB`
                        : "0 MB"}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Botón Unir Videos */}
          <div className="flex justify-center pt-4">
            <Button
              onClick={handleUnirVideos}
              disabled={
                !selectedVideo1 ||
                !selectedVideo2 ||
                isUniting ||
                !getSelectedVideo1() ||
                !getSelectedVideo2()
              }
              size="lg"
              className="min-w-[200px]"
            >
              {isUniting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uniendo videos...
                </>
              ) : (
                "Unir Videos"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
