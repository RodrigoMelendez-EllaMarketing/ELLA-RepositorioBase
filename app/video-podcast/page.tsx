"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, Upload, FileAudio, Play, Pause, Volume2, Clock, User, Mic, Video } from "lucide-react"
import { useRouter } from "next/navigation"
import { useUserStore } from "@/lib/store/user-store"
import { toast } from "sonner"
import { SupabaseStorageService } from "@/lib/services/supabase-storage-service"
import { supabase } from "@/lib/supabase/client"
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip"
import { Info } from "lucide-react"

export default function VideoPodcastPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useUserStore()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  // Form state
  const [title, setTitle] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [enfoquedevideo, setenfoquedevideo] = useState("")
  const [enfoquedevideoOtro, setenfoquedevideoOtro] = useState("")
  const [filtroPalabras, setFiltroPalabras] = useState("")
  const [duracionDeseada, setDuracionDeseada] = useState("")
  const [resolucionDeseada, setResolucionDeseada] = useState("")

  // Nuevos campos para efectos visuales

  // Media player state
  const [isPlaying, setIsPlaying] = useState(false)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [isVideoFile, setIsVideoFile] = useState(false)

  // Upload state
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string>("")
  const [uploadedFilePath, setUploadedFilePath] = useState<string>("")

  // Subtítulos y Textos
  const [usarSubtitulosAutomaticos, setUsarSubtitulosAutomaticos] = useState(true)
  const [usarSubtitulosPersonalizados, setUsarSubtitulosPersonalizados] = useState(false)
  const [frasesVirales, setFrasesVirales] = useState("")
  const [estiloSubtitulosManual, setEstiloSubtitulosManual] = useState("")
  const [efectosTexto, setEfectosTexto] = useState("")
  const [posicionTextoManual, setPosicionTextoManual] = useState("")

  // Redirigir si no está autenticado
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth")
    }
  }, [isAuthenticated, router])

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type - now accepts both audio and video files
      const isAudio = file.type.startsWith("audio/")
      const isVideo =
        file.type.startsWith("video/") &&
        (file.type === "video/mp4" ||
          file.type === "video/mov" ||
          file.type === "video/avi" ||
          file.type === "video/webm")

      if (!isAudio && !isVideo) {
        toast.error("Por favor selecciona un archivo de audio o video válido (MP4, MOV, AVI, WEBM, MP3, WAV, M4A)")
        return
      }

      // Validate file size (max 5GB for video, 1GB for audio)
      const maxSize = isVideo ? 5 * 1024 * 1024 * 1024 : 1024 * 1024 * 1024 // 5GB for video, 1GB for audio
      const maxSizeText = isVideo ? "5GB" : "1GB"

      if (file.size > maxSize) {
        toast.error(`El archivo es demasiado grande. Máximo ${maxSizeText}`)
        return
      }

      setSelectedFile(file)
      setIsVideoFile(isVideo)
      // Reset upload state when new file is selected
      setUploadedFileUrl("")
      setUploadedFilePath("")
      toast.success("Archivo seleccionado correctamente")

      const mediaUrl = URL.createObjectURL(file)
      if (isVideo && videoRef.current) {
        if (videoRef.current.src && videoRef.current.src.startsWith("blob:")) {
          URL.revokeObjectURL(videoRef.current.src)
        }
        videoRef.current.src = mediaUrl
        // Reset audio ref
        if (audioRef.current) {
          if (audioRef.current.src && audioRef.current.src.startsWith("blob:")) {
            URL.revokeObjectURL(audioRef.current.src)
          }
          audioRef.current.src = ""
        }
      } else if (isAudio && audioRef.current) {
        if (audioRef.current.src && audioRef.current.src.startsWith("blob:")) {
          URL.revokeObjectURL(audioRef.current.src)
        }
        audioRef.current.src = mediaUrl
        // Reset video ref
        if (videoRef.current) {
          if (videoRef.current.src && videoRef.current.src.startsWith("blob:")) {
            URL.revokeObjectURL(videoRef.current.src)
          }
          videoRef.current.src = ""
        }
      }
    }
  }

  const handleMediaLoadedMetadata = () => {
    const mediaElement = isVideoFile ? videoRef.current : audioRef.current
    if (mediaElement) {
      setDuration(mediaElement.duration)
    }
  }

  const handleMediaTimeUpdate = () => {
    const mediaElement = isVideoFile ? videoRef.current : audioRef.current
    if (mediaElement) {
      setCurrentTime(mediaElement.currentTime)
    }
  }

  const togglePlayPause = () => {
    const mediaElement = isVideoFile ? videoRef.current : audioRef.current
    if (mediaElement) {
      if (isPlaying) {
        mediaElement.pause()
      } else {
        mediaElement.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes}:${seconds.toString().padStart(2, "0")}`
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes"
    const k = 1024
    const sizes = ["Bytes", "KB", "MB", "GB"]
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i]
  }

  const uploadFileToSupabase = async (file: File): Promise<{ url: string; path: string }> => {
    if (!user?.id) {
      throw new Error("Usuario no autenticado")
    }

    setUploadProgress(0)

    // Simulate progress for user feedback (since Supabase doesn't provide real progress)
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) return prev
        return prev + Math.random() * 10
      })
    }, 500)

    try {
      const result = await SupabaseStorageService.uploadFileDirectly(file, user.id)

      clearInterval(progressInterval)
      setUploadProgress(100)

      if (!result.success) {
        throw new Error(result.error || "Error al subir archivo")
      }

      return {
        url: result.url!,
        path: result.path!,
      }
    } catch (error) {
      clearInterval(progressInterval)
      throw error
    }
  }

  const handleUpload = async () => {
    if (!selectedFile || !user) {
      return
    }

    setIsUploading(true)

    try {
      toast.info(
        `Subiendo archivo de ${isVideoFile ? "video" : "audio"}... Esto puede tomar varios minutos para archivos grandes.`,
      )

      const { url, path } = await uploadFileToSupabase(selectedFile)

      setUploadedFileUrl(url)
      setUploadedFilePath(path)

      toast.success("Archivo subido exitosamente")
    } catch (error) {
      console.error("Error al subir archivo:", error)
      toast.error(error instanceof Error ? error.message : "Error al subir archivo")
    } finally {
      setIsUploading(false)
      setUploadProgress(0)
    }
  }

  const [processing, setProcessing] = useState(false) // Estado para pantalla de carga

  const handleSubmit = async () => {
    if (!user) {
      toast.error("Debes iniciar sesión para crear un video")
      router.push("/auth")
      return
    }
    if (!title.trim()) {
      toast.error("El título es requerido")
      return
    }
    if (!selectedFile) {
      toast.error("Debes seleccionar un archivo de audio o video")
      return
    }
    if (!uploadedFileUrl) {
      toast.error("Debes subir el archivo primero")
      return
    }
    if (!enfoquedevideo) {
      toast.error("Selecciona el tipo de contenido")
      return
    }
    if (!duracionDeseada) {
      toast.error("Selecciona la duración deseada")
      return
    }
    if (!resolucionDeseada) {
      toast.error("Selecciona la resolución deseada")
      return
    }

    setIsSubmitting(true)
    setProcessing(true) // Activar pantalla de carga

    try {
      toast.info("Creando video...")
      const session = await supabase.auth.getSession()
      const token = session?.data?.session?.access_token
      const body = {
        titulo_del_video: title.trim(),
        fileUrl: uploadedFileUrl,
        filePath: uploadedFilePath,
        fileName: selectedFile.name,
        fileSize: selectedFile.size,
        fileType: selectedFile.type,
        enfoquedevideo: enfoquedevideo === "otro" ? enfoquedevideoOtro : enfoquedevideo,
        filtroPalabras,
        duracionDeseada,
        resolucionDeseada,

        // Subtítulos automáticos
        usar_subtitulos_automaticos: usarSubtitulosAutomaticos,
      }
      const response = await fetch("/api/create-podcast-video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
      })
      const data = await response.json()
      if (!response.ok || !data.success) {
        throw new Error(data.error || `Error ${response.status}: ${response.statusText}`)
      }
      toast.success("Video creado exitosamente")
      router.push("/dashboard-client")
    } catch (error) {
      console.error("Error:", error)
      toast.error(error instanceof Error ? error.message : "Error al crear el video")
    } finally {
      setIsSubmitting(false)
      setProcessing(false) // Desactivar pantalla de carga
    }
  }

  if (processing) {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm"
        role="status"
        aria-busy="true"
        aria-live="polite"
      >
        <div className="text-center space-y-4">
          <div
            style={{
              width: "64px",
              height: "64px",
              border: "6px solid rgba(229, 231, 235, 0.6)",
              borderTop: "6px solid #ec4899",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto",
            }}
          ></div>
          <h2 className="text-xl font-medium text-white">Procesando video</h2>
          <p className="text-gray-200">Estamos convirtiendo tu podcast en video viral...</p>
          <div className="pt-2">
            <Button
              onClick={() => {
                setProcessing(false)
                router.push("/dashboard")
              }}
              variant="secondary"
            >
              Procesar en segundo plano
            </Button>
          </div>
        </div>
        <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    )
  }

  return (
    <TooltipProvider>
      <div className="container mx-auto py-8 max-w-4xl">
        <div className="mb-8">
          <Button variant="ghost" onClick={() => router.back()} className="mb-4">
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Crear Video desde Podcast/Video
          </h1>
          <p className="text-muted-foreground text-base font-medium">
            Convierte tu podcast o video en un video viral con visualizaciones atractivas
          </p>
        </div>
        <div className="grid gap-8">
          {/* Media Upload */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
                <Mic className="h-5 w-5" />
                Archivo de Video
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-base font-semibold text-gray-900 flex items-center gap-1 dark:text-white">
                  Seleccionar Archivo *
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-pointer text-blue-500">
                        <Info size={16} />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      Sube un archivo de audio (MP3, WAV, M4A) o video (MP4, MOV, AVI, WEBM). Máx. 1GB audio, 5GB video.
                    </TooltipContent>
                  </Tooltip>
                </Label>
                <div className="mt-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="audio/*,video/mp4,video/mov,video/avi,video/webm"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-32 border-2 border-dashed border-gray-300 hover:border-gray-400 text-base font-medium"
                    disabled={isUploading}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Upload className="h-8 w-8 text-gray-400" />
                      <span>Haz clic para seleccionar archivo</span>
                      <span className="text-sm text-gray-500">
                        Audio: MP3, WAV, M4A (máx. 1GB)
                        <br />
                        Video: MP4, MOV, AVI, WEBM (máx. 5GB)
                      </span>
                    </div>
                  </Button>
                </div>
              </div>
              {selectedFile && (
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-lg">
                    {isVideoFile ? (
                      <Video className="h-8 w-8 text-blue-600" />
                    ) : (
                      <FileAudio className="h-8 w-8 text-blue-600" />
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-blue-800 text-base">{selectedFile.name}</p>
                      <p className="text-sm text-blue-600 font-medium">
                        {formatFileSize(selectedFile.size)} • {isVideoFile ? "Video" : "Audio"}
                      </p>
                    </div>
                    {uploadedFileUrl ? (
                      <Badge variant="default" className="text-base font-medium bg-green-600">
                        Subido
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="text-base font-medium">
                        Seleccionado
                      </Badge>
                    )}
                  </div>
                  {/* Upload Button */}
                  {!uploadedFileUrl && (
                    <div className="flex justify-center">
                      <Button onClick={handleUpload} disabled={isUploading} size="lg" className="text-base font-medium">
                        {isUploading ? "Subiendo..." : `Subir ${isVideoFile ? "Video" : "Audio"}`}
                      </Button>
                    </div>
                  )}
                  {/* Upload Progress */}
                  {isUploading && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm font-medium">
                        <span>Subiendo archivo... ({formatFileSize(selectedFile.size)})</span>
                        <span>{Math.round(uploadProgress)}%</span>
                      </div>
                      <Progress value={uploadProgress} className="w-full" />
                      <p className="text-xs text-gray-500">
                        Los archivos grandes pueden tomar varios minutos en subir. Por favor mantén esta página abierta.
                      </p>
                    </div>
                  )}
                  {/* Media Preview */}
                  {uploadedFileUrl && (
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-4 mb-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={togglePlayPause}
                          disabled={!selectedFile}
                        >
                          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        </Button>
                        <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                          <Clock className="h-4 w-4" />
                          {formatTime(currentTime)} / {formatTime(duration)}
                        </div>
                        <Volume2 className="h-4 w-4 text-gray-600" />
                      </div>
                      {/* Video Preview */}
                      {isVideoFile && (
                        <video
                          ref={videoRef}
                          onLoadedMetadata={handleMediaLoadedMetadata}
                          onTimeUpdate={handleMediaTimeUpdate}
                          onEnded={() => setIsPlaying(false)}
                          className="w-full max-w-md h-48 bg-black rounded-lg"
                          controls={false}
                        />
                      )}
                      {/* Audio Preview (hidden) */}
                      <audio
                        ref={audioRef}
                        onLoadedMetadata={handleMediaLoadedMetadata}
                        onTimeUpdate={handleMediaTimeUpdate}
                        onEnded={() => setIsPlaying(false)}
                        className="hidden"
                      />
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
                <User className="h-5 w-5" />
                Información Básica
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label
                  htmlFor="title"
                  className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
                >
                  Título del Video *
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-pointer text-blue-500">
                        <Info size={16} />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>Escribe un título claro y descriptivo para tu video podcast.</TooltipContent>
                  </Tooltip>
                </Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej: Episodio 1: Los secretos del éxito"
                  className="text-base"
                  required
                />
              </div>
              {/* Nuevos campos para video podcast */}
              <div>
                <Label
                  htmlFor="enfoquedevideo"
                  className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
                >
                  Enfoque del video *
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-pointer text-blue-500">
                        <Info size={16} />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      Define el enfoque del podcast para guiar la selección de clips y edición visual.
                    </TooltipContent>
                  </Tooltip>
                </Label>
                <Select value={enfoquedevideo} onValueChange={setenfoquedevideo}>
                  <SelectTrigger className="text-base">
                    <SelectValue placeholder="Selecciona el tipo de contenido" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Humor">Humor</SelectItem>
                    <SelectItem value="Informativo">Informativo</SelectItem>
                    <SelectItem value="Emocional">Emocional</SelectItem>
                    <SelectItem value="Controversial">Controversial</SelectItem>
                    <SelectItem value="Cinematografico">Cinematográfico</SelectItem>
                    <SelectItem value="Viral_Agresivo">Viral Agresivo</SelectItem>
                    <SelectItem value="otro">Otro</SelectItem>
                  </SelectContent>
                </Select>

                {enfoquedevideo === "otro" && (
                  <Input
                    id="enfoquedevideoOtro"
                    value={enfoquedevideoOtro}
                    onChange={(e) => setenfoquedevideoOtro(e.target.value)}
                    placeholder="Describe el enfoque del video"
                    className="text-base mt-2"
                  />
                )}
              </div>

              <div>
                <Label
                  htmlFor="filtroPalabras"
                  className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
                >
                  Filtro de palabras clave
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-pointer text-blue-500">
                        <Info size={16} />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      Palabras importantes que deben influir en la detección de momentos virales.
                    </TooltipContent>
                  </Tooltip>
                </Label>
                <Input
                  id="filtroPalabras"
                  value={filtroPalabras}
                  onChange={(e) => setFiltroPalabras(e.target.value)}
                  placeholder="Ej: inversión, motivación, crisis, final feliz"
                  className="text-base"
                />
              </div>

              <div>
                <Label
                  htmlFor="duracionDeseada"
                  className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
                >
                  Duración deseada *
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-pointer text-blue-500">
                        <Info size={16} />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      Tiempo estimado para cada clip generado (usado para definir start y end).
                    </TooltipContent>
                  </Tooltip>
                </Label>
                <Select value={duracionDeseada} onValueChange={setDuracionDeseada}>
                  <SelectTrigger className="text-base">
                    <SelectValue placeholder="Selecciona la duración deseada" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="30s">30s</SelectItem>
                    <SelectItem value="45s">45s</SelectItem>
                    <SelectItem value="60s">60s</SelectItem>
                    <SelectItem value="75s">75s</SelectItem>
                    <SelectItem value="90s">90s</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label
                  htmlFor="resolucionDeseada"
                  className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
                >
                  Resolución Deseada *
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-pointer text-blue-500">
                        <Info size={16} />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      Selecciona la resolución del video final. 9:16 para formato vertical (TikTok, Instagram Stories) o
                      16:9 para formato horizontal (YouTube).
                    </TooltipContent>
                  </Tooltip>
                </Label>
                <Select value={resolucionDeseada} onValueChange={setResolucionDeseada}>
                  <SelectTrigger className="text-base">
                    <SelectValue placeholder="Selecciona la resolución deseada" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="9:16">9:16 (Vertical - TikTok, Instagram Stories)</SelectItem>
                    <SelectItem value="16:9">16:9 (Horizontal - YouTube)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Subtítulos y Textos */}
              <div className="pt-6">
                <h3 className="text-lg font-bold mb-2 text-blue-700">Subtítulos y Textos</h3>
                
                <div className="space-y-2">
                  <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    Subtítulos automáticos
                  </Label>

                  <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-3">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">
                        {usarSubtitulosAutomaticos
                          ? "Se generarán subtítulos automáticos para el video."
                          : "El video no incluirá subtítulos automáticos."}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Activa esta opción si deseas que el video tenga subtítulos generados automáticamente.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setUsarSubtitulosAutomaticos(!usarSubtitulosAutomaticos)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full border transition-colors ${
                        usarSubtitulosAutomaticos
                          ? "bg-emerald-500 border-emerald-500"
                          : "bg-gray-300 border-gray-400"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                          usarSubtitulosAutomaticos ? "translate-x-5" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-end">
            <Button
              onClick={handleSubmit}
              disabled={
                isSubmitting ||
                !title.trim() ||
                !selectedFile ||
                !uploadedFileUrl ||
                !enfoquedevideo ||
                !duracionDeseada ||
                !resolucionDeseada
              }
              size="lg"
              className="text-base font-medium"
            >
              {isSubmitting ? "Creando Video..." : "Crear Video"}
            </Button>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}
