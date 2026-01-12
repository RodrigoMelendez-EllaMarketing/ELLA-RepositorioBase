"use client"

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

interface VideoLibraryProps {
  filterType?: string
  onVideoDeleted?: () => void
  refreshSignal?: number
}

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import {
  Play,
  Download,
  MoreVertical,
  Search,
  Filter,
  Calendar,
  Clock,
  Eye,
  Trash2,
  Video,
  Mic,
  FileText,
  Newspaper,
} from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { toast } from "sonner"
import { getUserVideosWithOptions } from "@/lib/services/video-service"
import { useUserStore } from "@/lib/store/user-store"
import Link from "next/link"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"

import { supabase } from "../lib/supabase-client"

// Añade esta función auxiliar para eliminar el video en el backend
async function deleteVideoById(videoId: string) {
  console.log("Intentando borrar video", videoId)
  let accessToken: string | undefined
  // Para supabase-js v2
  if (supabase.auth.getSession) {
    const { data } = await supabase.auth.getSession()
    accessToken = data.session?.access_token
  } else if (supabase.auth.session) {
    // Para supabase-js v1
    accessToken = supabase.auth.session()?.access_token
  }
  const res = await fetch(`/api/videos/${videoId}`, {
    method: "DELETE",
    headers: {
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      "Content-Type": "application/json",
    },
  })
  console.log("Respuesta recibida", res)
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error || "No se pudo eliminar el video")
  }
  return true
}

export default function VideoLibrary({ filterType, onVideoDeleted, refreshSignal }: VideoLibraryProps) {
  const { user } = useUserStore()
  const [videos, setVideos] = useState<VideoWithOptions[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [sortBy, setSortBy] = useState("created_at")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc")
  const [videoToDelete, setVideoToDelete] = useState<VideoWithOptions | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchVideos = async () => {
    if (!user?.id) return

    try {
      setLoading(true)
      console.log("Fetching videos with filter:", filterType)

      const result = await getUserVideosWithOptions(user.id, filterType)

      if (result.success && result.videos) {
        console.log("Videos fetched:", result.videos.length)
        setVideos(result.videos)
      } else {
        console.error("Error fetching videos:", result.error)
        toast({
          variant: "destructive",
          title: "Error",
          description: "No se pudieron cargar los videos",
        })
      }
    } catch (error) {
      console.error("Error fetching videos:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Ocurrió un error al cargar los videos",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchVideos()
  }, [user?.id, filterType])

  // Nuevo efecto: recarga cuando refreshSignal cambia
  useEffect(() => {
    if (typeof refreshSignal !== "undefined") {
      fetchVideos()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshSignal])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800"
      case "processing":
        return "bg-yellow-100 text-yellow-800"
      case "failed":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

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

  const handleDownload = (video: VideoWithOptions) => {
    const link = document.createElement("a")
    link.href = video.file_url
    link.download = video.file_name
    link.target = "_blank"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast({
      title: "Descarga iniciada",
      description: `Descargando ${video.title}`,
    })
  }

  const handleDelete = async (videoId: string) => {
    console.log("handleDelete llamado con id:", videoId)
    setDeleting(true)
    try {
      await deleteVideoById(videoId)
      await fetchVideos() // Refresca la lista desde la base de datos
      toast({
        title: "Video eliminado",
        description: "El video ha sido eliminado correctamente",
      })
      if (onVideoDeleted) onVideoDeleted()
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "No se pudo eliminar el video",
      })
    } finally {
      setDeleting(false)
      setVideoToDelete(null)
    }
  }

  const filteredVideos = videos.filter((video) => video.title.toLowerCase().includes(searchTerm.toLowerCase()))

  const sortedVideos = [...filteredVideos].sort((a, b) => {
    const aValue = a[sortBy as keyof VideoWithOptions]
    const bValue = b[sortBy as keyof VideoWithOptions]

    if (sortOrder === "asc") {
      return aValue > bValue ? 1 : -1
    } else {
      return aValue < bValue ? 1 : -1
    }
  })

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="h-8 bg-gray-200 rounded w-48 animate-pulse"></div>
          <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="aspect-video bg-gray-200 rounded-t-lg"></div>
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Mi Biblioteca de Videos</h2>
          <p className="text-muted-foreground">
            {videos.length} video{videos.length !== 1 ? "s" : ""}
            {filterType && ` de tipo ${getTypeLabel(filterType)}`}
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Buscar videos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Ordenar por" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="created_at">Fecha de creación</SelectItem>
            <SelectItem value="title">Título</SelectItem>
            <SelectItem value="duration">Duración</SelectItem>
            <SelectItem value="file_size">Tamaño</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
          className="w-full sm:w-auto"
        >
          <Filter className="h-4 w-4 mr-2" />
          {sortOrder === "asc" ? "↑" : "↓"}
        </Button>
      </div>

      {/* Videos Grid */}
      {sortedVideos.length === 0 ? (
        <Card className="p-12 text-center">
          <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No hay videos</h3>
          <p className="text-muted-foreground mb-4">
            {searchTerm
              ? "No se encontraron videos que coincidan con tu búsqueda"
              : filterType
                ? `No tienes videos de tipo ${getTypeLabel(filterType)} aún`
                : "Aún no has creado ningún video"}
          </p>
          {!searchTerm && (
            <Button asChild>
              <Link href="/quiz">Crear mi primer video</Link>
            </Button>
          )}
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedVideos.map((video) => {
              
              // 1. LÓGICA INTELIGENTE DE IMAGEN
              // Primero intentamos usar la miniatura estándar
              let displayImage = video.thumbnail_url;
              
              // Si NO hay miniatura (o es placeholder) Y es tipo "noticias", buscamos en las opciones
              if ((!displayImage || displayImage.includes("placeholder")) && video.type === "noticias" && video.options?.url_imagen) {
                displayImage = video.options.url_imagen;
              }

              return (
                <Card key={video.id} className="group hover:shadow-lg transition-shadow">
                  <div className="relative aspect-video bg-slate-100 dark:bg-slate-800 rounded-t-lg overflow-hidden group">
                    {/* LOGICA MAESTRA DE VISUALIZACIÓN */}
                    {(() => {
                      // 1. Buscamos imagen oficial
                      const hasThumbnail = video.thumbnail_url && !video.thumbnail_url.includes("placeholder");
                      // 2. Buscamos imagen de noticias
                      const hasNewsImage = video.type === "noticias" && video.options?.url_imagen;
                      // 3. Buscamos si el video ya existe y es reproducible
                      const hasVideoFile = video.status === "completed" && video.url;

                      if (hasThumbnail) {
                        return <img src={video.thumbnail_url} alt={video.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />;
                      } 
                      else if (hasNewsImage) {
                        return <img src={video.options.url_imagen} alt={video.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />;
                      } 
                      else if (hasVideoFile) {
                        // AQUÍ ESTÁ EL TRUCO: Si hay video, lo mostramos como preview
                        return (
                          <video 
                            src={`${video.url}#t=0.1`} // Truco para cargar el primer frame
                            className="w-full h-full object-cover"
                            preload="metadata"
                            muted
                            playsInline
                          />
                        );
                      } 
                      else {
                        // FALLBACK (Blur bonito) si no hay nada
                        return (
                          <div className="w-full h-full flex flex-col items-center justify-center relative">
                             <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-black opacity-80"></div>
                             <div className="z-10 flex flex-col items-center text-slate-500">
                                {getTypeIcon(video.type)}
                                <span className="text-[10px] mt-2 font-mono uppercase">Sin Vista Previa</span>
                             </div>
                          </div>
                        );
                      }
                    })()}
                    {/* Overlay con botón de Ver Detalles */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-10">
                      <Button size="sm" variant="secondary" asChild>
                        <Link href={`/video/${video.id}`}>
                          <Play className="h-4 w-4 mr-2" />
                          Ver Detalles
                        </Link>
                      </Button>
                    </div>

                    {/* Badge de estado */}
                    <Badge className={`absolute top-2 left-2 ${getStatusColor(video.status)}`}>
                      {video.status === "completed" ? "Completado" 
                      : video.status === "processing" ? "Procesando" 
                      : video.status === "failed" ? "Error" 
                      : video.status}
                    </Badge>
                  </div>

                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg truncate">{video.title}</CardTitle>
                        <CardDescription className="flex items-center gap-2 mt-1">
                          {getTypeIcon(video.type)}
                          <span>{getTypeLabel(video.type)}</span>
                        </CardDescription>
                      </div>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/video/${video.id}`}>
                              <Eye className="h-4 w-4 mr-2" />
                              Ver detalles
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDownload(video)}>
                            <Download className="h-4 w-4 mr-2" />
                            Descargar
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setVideoToDelete(video)}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-0">
                    <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>{video.duration || "--:--"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{new Date(video.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    {/* 3. ARREGLO DEL "0 MB" */}
                    {/* Si el archivo pesa 0 o null, dejamos el espacio vacío para que se vea limpio */}
                    <div className="flex items-center justify-between text-xs text-muted-foreground h-4">
                      <span>
                        {video.file_size && video.file_size > 0 
                          ? `${(video.file_size / (1024 * 1024)).toFixed(1)} MB` 
                          : ""}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Global AlertDialog para eliminar */}
          {videoToDelete && (
            <Dialog
              open={!!videoToDelete}
              onOpenChange={(open) => {
                if (!open) setVideoToDelete(null)
              }}
            >
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>¿Estás seguro?</DialogTitle>
                  <DialogDescription>
                    Esta acción no se puede deshacer. El video será eliminado permanentemente.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setVideoToDelete(null)}>
                    Cancelar
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      const videoIdToDelete = videoToDelete.id
                      setVideoToDelete(null)
                      setTimeout(() => {
                        handleDelete(videoIdToDelete)
                      }, 100)
                    }}
                  >
                    Eliminar
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </>
      )}
    </div>
  )
}
