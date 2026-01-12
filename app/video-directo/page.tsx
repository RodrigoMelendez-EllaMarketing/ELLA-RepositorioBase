"use client"

import type React from "react"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { ChevronLeft, Image as ImageIcon, Info, PlayCircle, Upload, Loader2 } from "lucide-react"
import { useUserStore } from "@/lib/store/user-store"
import { toast } from "sonner"
import { supabase } from "@/lib/supabase/client"
import { SupabaseStorageService } from "@/lib/services/supabase-storage-service"

type ResolutionOption = "720p" | "1080p"

export default function VideoDirectoPage() {
  const router = useRouter()
  const { isAuthenticated, user } = useUserStore()

  const [title, setTitle] = useState("")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageUrlInput, setImageUrlInput] = useState("")
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null)
  const [isUploadingImage, setIsUploadingImage] = useState(false)

  const [prompt, setPrompt] = useState("")
  const [aspectRatio, setAspectRatio] = useState<string | null>(null)
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null)
  const [generateAudio, setGenerateAudio] = useState(true)
  const [resolution, setResolution] = useState<ResolutionOption | "">("")

  const [isLoading, setIsLoading] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [reviewItems, setReviewItems] = useState<any[] | null>(null)
  const [editedReviewItems, setEditedReviewItems] = useState<any[] | null>(null)
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [pendingVideoId, setPendingVideoId] = useState<string | null>(null)
  const [productionLoading, setProductionLoading] = useState(false)

  // Redirigir si no está autenticado
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth")
    }
  }, [isAuthenticated, router])

  // Limpiar URL de previsualización cuando cambie el archivo
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const canSubmit = useMemo(() => {
    const hasImage = !!imageFile || !!imageUrlInput.trim()
    return hasImage && !!title.trim() && !!prompt.trim() && !!resolution && !!aspectRatio && !isLoading
  }, [imageFile, imageUrlInput, title, prompt, resolution, aspectRatio, isLoading])

  const computeAspectRatio = (width: number, height: number) => {
    if (!width || !height) return

    const gcd = (a: number, b: number): number => {
      return b === 0 ? a : gcd(b, a % b)
    }

    const divisor = gcd(width, height)
    const simplifiedWidth = Math.round(width / divisor)
    const simplifiedHeight = Math.round(height / divisor)

    setImageDimensions({ width, height })
    setAspectRatio(`${simplifiedWidth}:${simplifiedHeight}`)
  }

  const handleImageFromFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Por favor selecciona un archivo de imagen válido (JPG, PNG, WEBP, etc.)")
      return
    }

    // 50MB máx para imagen
    const maxSize = 50 * 1024 * 1024
    if (file.size > maxSize) {
      toast.error("La imagen es demasiado grande. Tamaño máximo: 50MB")
      return
    }

    setImageFile(file)
    setImageUrlInput("")
    setUploadedImageUrl(null) // Reset uploaded URL

    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl)
    }

    const url = URL.createObjectURL(file)
    setPreviewUrl(url)

    const img = new window.Image()
    img.onload = () => {
      computeAspectRatio(img.width, img.height)
    }
    img.onerror = () => {
      toast.error("No se pudo analizar la imagen para obtener el aspect ratio")
    }
    img.src = url

    // Subir la imagen a Supabase Storage automáticamente
    if (user?.id) {
      setIsUploadingImage(true)
      try {
        toast.info("Subiendo imagen a Supabase Storage...")
        
        // Usar el método específico para subir imágenes de video-directo
        const result = await SupabaseStorageService.uploadVideoDirectoImage(file, user.id)
        
        if (result.success && result.url) {
          setUploadedImageUrl(result.url)
          toast.success("Imagen subida exitosamente")
        } else {
          toast.error(result.error || "Error al subir la imagen")
        }
      } catch (error) {
        console.error("Error al subir imagen:", error)
        toast.error("Error al subir la imagen a Supabase Storage")
      } finally {
        setIsUploadingImage(false)
      }
    } else {
      toast.warning("Debes iniciar sesión para subir la imagen automáticamente")
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleImageFromFile(file)
    }
  }

  const handleImageUrlBlur = () => {
    const url = imageUrlInput.trim()
    if (!url) {
      return
    }

    setImageFile(null)

    if (previewUrl && previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl)
    }

    setPreviewUrl(url)

    const img = new window.Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      computeAspectRatio(img.width, img.height)
    }
    img.onerror = () => {
      toast.error("No se pudo cargar la imagen desde la URL. Verifica que sea pública y válida.")
    }
    img.src = url
  }

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.error("El título del video es obligatorio")
      return
    }

    if (!prompt.trim()) {
      toast.error("El prompt es obligatorio")
      return
    }

    // Verificar que tenemos una URL de imagen (ya sea subida o ingresada)
    const finalImageUrl = uploadedImageUrl || imageUrlInput.trim()
    if (!finalImageUrl) {
      if (imageFile && !uploadedImageUrl) {
        toast.error("Espera a que la imagen termine de subirse antes de continuar")
        return
      }
      toast.error("Debes cargar una imagen o ingresar una URL de imagen")
      return
    }

    if (!aspectRatio) {
      toast.error("No se pudo determinar el aspect ratio de la imagen")
      return
    }

    if (!resolution) {
      toast.error("Selecciona la resolución del video")
      return
    }

    if (!user) {
      toast.error("Debes iniciar sesión para crear un video")
      router.push("/auth")
      return
    }

    setIsLoading(true)

    try {
      // Enviar solo JSON con la URL de la imagen, no el archivo binario
      const payload = {
        title: title.trim(),
        prompt: prompt.trim(),
        imageUrl: finalImageUrl,
        aspectRatio,
        resolution,
        generateAudio: generateAudio ? "true" : "false",
        ...(imageDimensions && {
          imageWidth: imageDimensions.width.toString(),
          imageHeight: imageDimensions.height.toString(),
        }),
      }

      const session = await supabase.auth.getSession()
      const token = session?.data?.session?.access_token

      const response = await fetch("/api/video-directo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({ error: `Error ${response.status}` }))
        throw new Error(data.error || `Error en el servidor: ${response.status}`)
      }

      const result = await response.json()
      console.log("[VIDEO-DIRECTO] Respuesta completa del API:", result)
      console.log("[VIDEO-DIRECTO] result.data:", result.data)
      console.log("[VIDEO-DIRECTO] result.data?.reviewItems:", result.data?.reviewItems)
      console.log("[VIDEO-DIRECTO] Es array?:", Array.isArray(result.data?.reviewItems))
      console.log("[VIDEO-DIRECTO] Longitud:", Array.isArray(result.data?.reviewItems) ? result.data.reviewItems.length : "N/A")

      if (!result.success) {
        throw new Error(result.error || "Error al procesar la solicitud")
      }

      // Si viene respuesta de revisión (human-in-the-loop), mostrar popup
      // Verificar si reviewItems existe y es un array con elementos
      const reviewItemsData = result.data?.reviewItems
      if (reviewItemsData && Array.isArray(reviewItemsData) && reviewItemsData.length > 0) {
        console.log("[VIDEO-DIRECTO] Mostrando dialog de revisión con", reviewItemsData.length, "items")
        setReviewItems(reviewItemsData)
        // Crear una copia profunda para edición
        setEditedReviewItems(JSON.parse(JSON.stringify(reviewItemsData)))
        if (result.data.videoId) setPendingVideoId(result.data.videoId)
        setIsLoading(false)
        setReviewOpen(true)
        return // esperar confirmación del usuario
      }

      console.log("[VIDEO-DIRECTO] No se encontraron reviewItems, redirigiendo al dashboard")
      toast.success("Solicitud enviada correctamente. El video se está generando en segundo plano.")
      router.push("/dashboard-client")
    } catch (error) {
      console.error("Error al enviar a n8n:", error)
      toast.error(error instanceof Error ? error.message : "Error al enviar la solicitud al webhook")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <div className="mb-8">
        <Button variant="ghost" onClick={() => router.back()} className="mb-4">
          <ChevronLeft className="h-4 w-4 mr-2" />
          Volver
        </Button>
        <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Video Directo
        </h1>
        <p className="text-muted-foreground text-base font-medium">
          Genera un video directamente a partir de una imagen y un prompt, enviando los datos a tu workflow de n8n.
        </p>
      </div>

      {/* Banner de estado de carga inicial */}
      {isLoading && (
        <div
          style={{
            position: "fixed",
            top: "80px", // Dejar espacio para el navbar
            left: 0,
            width: "100%",
            height: "calc(100% - 80px)", // Restar altura del navbar
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            backdropFilter: "blur(8px)",
          }}
        >
          <div
            style={{
              width: "120px",
              height: "120px",
              border: "8px solid #e5e7eb",
              borderTop: "8px solid #3b82f6",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              marginBottom: "24px",
            }}
          ></div>
          <h3
            style={{
              fontSize: "24px",
              fontWeight: "600",
              color: "#1f2937",
              marginBottom: "12px",
              textAlign: "center",
            }}
          >
            Procesando tu solicitud
          </h3>
          <p
            style={{
              fontSize: "16px",
              color: "#6b7280",
              textAlign: "center",
              maxWidth: "400px",
              lineHeight: "1.5",
            }}
          >
            Espera 1 minuto y se mostrarán los prompts para la creación del video
          </p>
          <style jsx>{`
            @keyframes spin {
              0% {
                transform: rotate(0deg);
              }
              100% {
                transform: rotate(360deg);
              }
            }
          `}</style>
        </div>
      )}

      {/* Banner de estado de carga de producción */}
      {productionLoading && (
        <div
          style={{
            position: "fixed",
            top: "80px", // Dejar espacio para el navbar
            left: 0,
            width: "100%",
            height: "calc(100% - 80px)", // Restar altura del navbar
            backgroundColor: "rgba(255, 255, 255, 0.95)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            backdropFilter: "blur(8px)",
          }}
        >
          <div
            style={{
              width: "120px",
              height: "120px",
              border: "8px solid #e5e7eb",
              borderTop: "8px solid #10b981",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              marginBottom: "24px",
            }}
          ></div>
          <h3
            style={{
              fontSize: "24px",
              fontWeight: "600",
              color: "#1f2937",
              marginBottom: "12px",
              textAlign: "center",
            }}
          >
            Generando tu video
          </h3>
          <p
            style={{
              fontSize: "16px",
              color: "#6b7280",
              textAlign: "center",
              maxWidth: "400px",
              lineHeight: "1.5",
            }}
          >
            Espera 4 minutos para que se realice el video
          </p>
          <style jsx>{`
            @keyframes spin {
              0% {
                transform: rotate(0deg);
              }
              100% {
                transform: rotate(360deg);
              }
            }
          `}</style>
        </div>
      )}

      <div className="grid gap-8">
        {/* Imagen de referencia */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
              <ImageIcon className="h-5 w-5" />
              Imagen de Referencia
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3">
                <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                  Subir archivo de imagen
                  <Info className="h-4 w-4 text-blue-500" />
                </Label>
                <div>
                  <Input type="file" accept="image/*" onChange={handleFileChange} />
                  <p className="mt-1 text-xs text-muted-foreground">
                    Formatos recomendados: JPG, PNG, WEBP. Tamaño máximo 50MB.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <Label
                  htmlFor="image-url"
                  className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
                >
                  O URL de imagen
                  <Info className="h-4 w-4 text-blue-500" />
                </Label>
                <Input
                  id="image-url"
                  type="url"
                  placeholder="https://tusitio.com/imagen.jpg"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  onBlur={handleImageUrlBlur}
                  className="text-base"
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Usa una URL pública y directa a la imagen. Al salir del campo intentaremos previsualizarla y calcular el
                  aspect ratio.
                </p>
              </div>
            </div>

            {previewUrl && (
              <div className="space-y-3">
                <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  Previsualización
                  {aspectRatio && (
                    <Badge variant="outline" className="text-xs font-medium">
                      Aspect Ratio: {aspectRatio}
                    </Badge>
                  )}
                  {isUploadingImage && (
                    <Badge variant="secondary" className="text-xs font-medium">
                      Subiendo...
                    </Badge>
                  )}
                  {uploadedImageUrl && (
                    <Badge variant="default" className="text-xs font-medium bg-green-600">
                      Subida ✓
                    </Badge>
                  )}
                </Label>
                <div className="relative w-full overflow-hidden rounded-xl border bg-black/5 dark:bg-black/40">
                  <div className="aspect-video w-full flex items-center justify-center bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt="Previsualización de la imagen"
                      className="h-full w-full object-contain"
                    />
                  </div>
                </div>
                {isUploadingImage && (
                  <div className="text-xs text-muted-foreground text-center">
                    Subiendo imagen a Supabase Storage...
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Configuración del video */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl font-bold text-gray-900 dark:text-white">
              <PlayCircle className="h-5 w-5" />
              Configuración del Video
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label
                htmlFor="title"
                className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
              >
                Título del video *
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej: Video directo promocional"
                className="text-base"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="prompt"
                className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
              >
                Prompt *
              </Label>
              <Textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe el video que quieres generar a partir de esta imagen..."
                className="min-h-[120px] text-base"
              />
              <p className="text-xs text-muted-foreground">
                Sé específico: tipo de movimiento, estilo visual, emociones, texto en pantalla, etc.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                  Aspect Ratio (automático)
                </Label>
                <Input
                  value={aspectRatio ?? "Pendiente de calcular a partir de la imagen"}
                  readOnly
                  className="text-base bg-muted cursor-not-allowed"
                />
                {imageDimensions && (
                  <p className="text-xs text-muted-foreground">
                    Dimensiones detectadas: {imageDimensions.width}x{imageDimensions.height}px
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="resolution"
                  className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
                >
                  Resolución *
                </Label>
                <Select value={resolution} onValueChange={(value: ResolutionOption) => setResolution(value)}>
                  <SelectTrigger id="resolution" className="text-base">
                    <SelectValue placeholder="Selecciona la resolución" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="720p">720p (HD)</SelectItem>
                    <SelectItem value="1080p">1080p (Full HD)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                Generar audio
              </Label>
              <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-3">
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    {generateAudio ? "Se generará audio para el video" : "Video solo visual, sin audio generado"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Controla si quieres que se genere narración/audio automáticamente desde el prompt.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setGenerateAudio((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full border transition-colors ${
                    generateAudio ? "bg-emerald-500 border-emerald-500" : "bg-gray-300 border-gray-400"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      generateAudio ? "translate-x-5" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Envío */}
        <div className="flex flex-col gap-3 items-end">
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit || isLoading}
            size="lg"
            className="text-base font-medium flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Procesando tu solicitud...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Generar Video Directo
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Dialog de revisión de prompts */}
      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Revisar prompt generado</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 max-h-[60vh] overflow-auto">
            {editedReviewItems?.map((item, idx) => (
              <div key={idx} className="border rounded-md p-3">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm text-gray-500">
                    Clip #{item.clip_index ?? idx + 1}
                    {item.session_id && <span className="ml-2 text-xs">(Session: {item.session_id})</span>}
                  </div>

                  {/* Control de Audio */}
                  <div className="flex items-center gap-2">
                    <Label htmlFor={`audio-${idx}`} className="text-sm font-medium">
                      Audio
                    </Label>
                    <Switch
                      id={`audio-${idx}`}
                      checked={Boolean(item?.fal_body?.generate_audio ?? false)}
                      onCheckedChange={(checked) => {
                        setEditedReviewItems((prev) => {
                          if (!prev) return prev
                          const next = [...prev]
                          const current = { ...(next[idx] || {}) }
                          const falBody = { ...(current.fal_body || {}) }
                          falBody.generate_audio = checked
                          current.fal_body = falBody
                          next[idx] = current
                          return next
                        })
                      }}
                    />
                    <span className="text-xs text-gray-400">
                      {Boolean(item?.fal_body?.generate_audio) ? "ON" : "OFF"}
                    </span>
                  </div>
                </div>

                {/* Metadatos del clip */}
                {(item.style || item.camera || item.lighting || item.mood || item.motion) && (
                  <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
                    {item.style && (
                      <div>
                        <span className="font-semibold">Estilo:</span> {item.style}
                      </div>
                    )}
                    {item.camera && (
                      <div>
                        <span className="font-semibold">Cámara:</span> {item.camera}
                      </div>
                    )}
                    {item.lighting && (
                      <div>
                        <span className="font-semibold">Luz:</span> {item.lighting}
                      </div>
                    )}
                    {item.mood && (
                      <div>
                        <span className="font-semibold">Mood:</span> {item.mood}
                      </div>
                    )}
                    {item.motion && (
                      <div>
                        <span className="font-semibold">Movimiento:</span> {item.motion}
                      </div>
                    )}
                  </div>
                )}

                {/* Configuración FAL */}
                {item.fal_body && (
                  <div className="mb-3 p-2 bg-gray-50 dark:bg-gray-800 rounded-md text-xs">
                    <div className="font-semibold mb-1">Configuración FAL:</div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>Duración: {item.fal_body.duration || "8s"}</div>
                      <div>Resolución: {item.fal_body.resolution || resolution || "N/A"}</div>
                      {item.fal_body.seed && <div>Seed: {item.fal_body.seed}</div>}
                      {item.fal_body.enhance_prompt !== undefined && (
                        <div>Enhance: {item.fal_body.enhance_prompt ? "Sí" : "No"}</div>
                      )}
                      {item.fal_body.auto_fix !== undefined && (
                        <div>Auto Fix: {item.fal_body.auto_fix ? "Sí" : "No"}</div>
                      )}
                    </div>
                    {item.fal_body.negative_prompt && (
                      <div className="mt-2 pt-2 border-t border-gray-300 dark:border-gray-600">
                        <div className="font-semibold mb-1">Negative Prompt:</div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">{item.fal_body.negative_prompt}</div>
                      </div>
                    )}
                  </div>
                )}

                {/* Prompt completo */}
                {item.prompt && (
                  <div className="mt-2">
                    <div className="font-semibold mb-2">Prompt (editable)</div>
                    <Textarea
                      rows={8}
                      value={item.prompt || ""}
                      onChange={(e) => {
                        const value = e.target.value
                        setEditedReviewItems((prev) => {
                          if (!prev) return prev
                          const next = [...prev]
                          const current = { ...(next[idx] || {}) }
                          current.prompt = value
                          // También actualizar el prompt dentro de fal_body si existe
                          if (current.fal_body) {
                            current.fal_body.prompt = value
                          }
                          next[idx] = current
                          return next
                        })
                      }}
                    />
                  </div>
                )}

                {/* Imagen de referencia */}
                {(item.image_url || uploadedImageUrl || imageUrlInput.trim()) && (
                  <div className="mt-3">
                    <div className="font-semibold mb-2">Imagen de referencia</div>
                    <div className="relative w-full overflow-hidden rounded-xl border bg-black/5 dark:bg-black/40">
                      <div className="aspect-video w-full flex items-center justify-center bg-muted">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image_url || uploadedImageUrl || imageUrlInput.trim()}
                          alt="Imagen de referencia"
                          className="h-full w-full object-contain max-h-48"
                          onError={(e) => {
                            console.error("Error cargando imagen:", e)
                          }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button
              disabled={reviewSubmitting}
              onClick={async () => {
                if (!editedReviewItems) {
                  setReviewOpen(false)
                  router.push("/dashboard-client")
                  return
                }
                try {
                  setReviewSubmitting(true)
                  setReviewOpen(false) // Cerrar el popup de revisión
                  setProductionLoading(true) // Activar pantalla de carga de producción

                  const session = await supabase.auth.getSession()
                  const token = session?.data?.session?.access_token

                  // Preparar los items con toda la estructura necesaria
                  const itemsToSend = editedReviewItems.map((item) => ({
                    video_id: pendingVideoId || item.video_id || null,
                    session_id: item.session_id || null,
                    clip_index: item.clip_index || 1,
                    prompt: item.prompt || "",
                    fal_endpoint_url: item.fal_endpoint_url || "https://fal.run/fal-ai/veo3/fast",
                    fal_body: {
                      prompt: item.prompt || item.fal_body?.prompt || "",
                      aspect_ratio: item.fal_body?.aspect_ratio || aspectRatio || "9:16",
                      duration: item.fal_body?.duration || "8s",
                      resolution: item.fal_body?.resolution || resolution || "1080p",
                      generate_audio: item.fal_body?.generate_audio ?? false,
                      enhance_prompt: item.fal_body?.enhance_prompt ?? true,
                      auto_fix: item.fal_body?.auto_fix ?? true,
                      seed: item.fal_body?.seed || null,
                      negative_prompt: item.fal_body?.negative_prompt || "",
                    },
                  }))

                  const resp = await fetch("/api/n8n/submit-review-video-directo", {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    },
                    body: JSON.stringify({
                      video_id: pendingVideoId,
                      user_id: user?.id ?? null,
                      title,
                      imageUrl: uploadedImageUrl || imageUrlInput.trim() || null,
                      items: itemsToSend,
                    }),
                  })
                  if (!resp.ok) {
                    const txt = await resp.text()
                    throw new Error(`Error submit-review: ${resp.status} ${txt}`)
                  }

                  // Iniciar polling para verificar el status del video
                  if (pendingVideoId) {
                    const checkVideoStatus = async () => {
                      try {
                        const { data: videoData, error } = await supabase
                          .from("videos")
                          .select("status")
                          .eq("id", pendingVideoId)
                          .single()

                        if (error) {
                          console.error("Error checking video status:", error)
                          return false
                        }

                        console.log(`[POLLING] Video ${pendingVideoId} status:`, videoData?.status)
                        return videoData?.status === "completed"
                      } catch (err) {
                        console.error("Error in polling:", err)
                        return false
                      }
                    }

                    // Polling cada 50 segundos hasta que el video esté completado
                    const pollInterval = setInterval(async () => {
                      const isCompleted = await checkVideoStatus()
                      if (isCompleted) {
                        clearInterval(pollInterval)
                        setProductionLoading(false)
                        toast.success("¡Video completado exitosamente!")
                        router.push("/dashboard-client")
                      }
                    }, 50000) // 50 segundos

                    // Timeout de seguridad: máximo 10 minutos (600 segundos)
                    setTimeout(() => {
                      clearInterval(pollInterval)
                      setProductionLoading(false)
                      toast.success("Video enviado a producción. Revisa tu dashboard para el estado actual.")
                      router.push("/dashboard-client")
                    }, 600000) // 10 minutos
                  } else {
                    // Si no hay videoId, redirigir inmediatamente
                    setProductionLoading(false)
                    toast.success("Aprobado y enviado a producción")
                    router.push("/dashboard-client")
                  }
                } catch (err) {
                  console.error(err)
                  toast.error(err instanceof Error ? err.message : "Error enviando a n8n")
                  setProductionLoading(false) // Desactivar pantalla de carga en caso de error
                } finally {
                  setReviewSubmitting(false)
                }
              }}
            >
              {reviewSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generando tu video...
                </>
              ) : (
                "Aprobar y continuar"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
