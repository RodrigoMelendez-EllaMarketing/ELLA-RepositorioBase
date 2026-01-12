"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Download, FileText, Calendar, User, Edit, Save, Copy, Newspaper, Clock } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { supabase } from "@/lib/supabase/client"

const ASPECT_RATIO_OPTIONS = ["21:9", "16:9", "3:2", "4:3", "5:4", "1:1", "4:5", "3:4", "2:3", "9:16"]

interface AutomatedNoteDetailsProps {
  id: string
  title: string
  type: string
  status: string
  created_at: string
  user_id: string
  options?: any
  onBack: () => void
}

export function AutomatedNoteDetails({
  id,
  title,
  type,
  status,
  created_at,
  user_id,
  options,
  onBack,
}: AutomatedNoteDetailsProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedTitle, setEditedTitle] = useState(title)
  const [currentTitle, setCurrentTitle] = useState(title)
  const [imageLoading, setImageLoading] = useState(true)
  const [imageError, setImageError] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isZoomOpen, setIsZoomOpen] = useState(false); // <--- AGREGA ESTO
  const [editedContent, setEditedContent] = useState(() => {
    return options?.contenido_nota || ""
  })
  const { toast } = useToast()
  const [showImageDialog, setShowImageDialog] = useState(false)
  const [newImageUrl, setNewImageUrl] = useState("")
  const [updatingImage, setUpdatingImage] = useState(false)
  const [isGeneratingImage, setIsGeneratingImage] = useState(false)
  const [isAspectDialogOpen, setIsAspectDialogOpen] = useState(false)
  const [selectedAspectRatio, setSelectedAspectRatio] = useState("1:1")
  const [imagePrompt, setImagePrompt] = useState(options?.image_prompt || "")
  const [generatedImages, setGeneratedImages] = useState<
    { url: string; content_type?: string; file_name?: string; width?: number; height?: number }[]
  >([])
  const [showGeneratedImageDialog, setShowGeneratedImageDialog] = useState(false)
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null)
  const [isConfirmingImage, setIsConfirmingImage] = useState(false)
  const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const pollingStartTimeRef = useRef<number | null>(null)
  const confirmationPollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const confirmationPollingStartTimeRef = useRef<number | null>(null)

  // Limpiar polling al desmontar el componente
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current)
      }
      if (confirmationPollingIntervalRef.current) {
        clearInterval(confirmationPollingIntervalRef.current)
      }
    }
  }, [])

  // Función para verificar si hay imágenes listas
  const checkForImages = async () => {
    try {
      const response = await fetch(`/api/n8n/news-image-completed?video_id=${encodeURIComponent(id)}`)
      
      if (!response.ok) {
        console.error("Error en la respuesta:", response.status)
        return
      }

      const data = await response.json()
      console.log("Datos recibidos del polling:", data)

      if (data.success && data.ready && data.images && Array.isArray(data.images) && data.images.length > 0) {
        // Limpiar polling
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current)
          pollingIntervalRef.current = null
        }
        pollingStartTimeRef.current = null
        setIsGeneratingImage(false)

        // Mostrar imágenes (máximo 3)
        const imagesToShow = data.images.slice(0, 3).map((img: any) => ({
          url: img.url,
          content_type: img.content_type || "image/png",
          file_name: img.file_name || img.url.split("/").pop() || "image.png",
          width: img.width || null,
          height: img.height || null,
        }))

        console.log("Imágenes a mostrar:", imagesToShow)

        setGeneratedImages(imagesToShow)
        // Seleccionar la primera imagen por defecto
        setSelectedImageUrl(imagesToShow[0]?.url || null)
        setShowGeneratedImageDialog(true)
        setIsAspectDialogOpen(false)

        toast({
          title: "Imágenes generadas",
          description: `Se generaron ${imagesToShow.length} imagen(es). Selecciona una para confirmar.`,
        })
      }
    } catch (error) {
      console.error("Error verificando imágenes:", error)
    }
  }

  const handleGenerateImage = async (aspectRatio: string) => {
    setIsGeneratingImage(true)
    try {
      const response = await fetch("/api/n8n/news-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          video_id: id,
          title: currentTitle,
          user_id,
          aspect_ratio: aspectRatio,
          image_prompt: imagePrompt,
        }),
      })

      const responseData = await response.json()

      if (!response.ok || (responseData.success === false && !responseData.timeout)) {
        throw new Error(responseData.error || "No se pudo generar la imagen")
      }

      // Si hay timeout, iniciar polling
      if (responseData.timeout) {
        setIsAspectDialogOpen(false)
        toast({
          title: "Solicitud enviada",
          description: "Generando imagen con IA. Esto puede tardar unos minutos...",
        })

        // Iniciar polling
        pollingStartTimeRef.current = Date.now()
        pollingIntervalRef.current = setInterval(() => {
          // Verificar si han pasado 2 minutos (120 segundos)
          if (pollingStartTimeRef.current && Date.now() - pollingStartTimeRef.current > 120000) {
            if (pollingIntervalRef.current) {
              clearInterval(pollingIntervalRef.current)
              pollingIntervalRef.current = null
            }
            pollingStartTimeRef.current = null
            setIsGeneratingImage(false)
            toast({
              title: "Tiempo de espera agotado",
              description: "No se recibió respuesta en 2 minutos. Por favor, intenta de nuevo.",
              variant: "destructive",
            })
            return
          }
          checkForImages()
        }, 3000) // Verificar cada 3 segundos

        return
      }

      // Si hay imágenes inmediatas, mostrarlas
      // El formato puede ser: [{ images: [...] }] o directamente { data: [{ images: [...] }] }
      let images: any[] = []
      
      if (Array.isArray(responseData)) {
        // Si es un array directo
        images = responseData.flatMap((item: any) => {
          if (item?.images && Array.isArray(item.images)) {
            return item.images
          }
          return []
        })
      } else if (responseData?.data) {
        // Si tiene propiedad data
        const dataArray = Array.isArray(responseData.data) ? responseData.data : [responseData.data]
        images = dataArray.flatMap((item: any) => {
          if (item?.images && Array.isArray(item.images)) {
            return item.images
          }
          return []
        })
      } else if (responseData?.images && Array.isArray(responseData.images)) {
        // Si tiene directamente un array de imágenes
        images = responseData.images
      }

      // Filtrar solo imágenes con URL válida
      images = images.filter((image: any) => image?.url)

      if (images.length > 0) {
        const imagesToShow = images.slice(0, 3).map((img: any) => ({
          url: img.url,
          content_type: img.content_type || "image/png",
          file_name: img.file_name || img.url.split("/").pop() || "image.png",
          width: img.width || null,
          height: img.height || null,
        }))

        setGeneratedImages(imagesToShow)
        // Seleccionar la primera imagen por defecto
        setSelectedImageUrl(imagesToShow[0]?.url || null)
        setShowGeneratedImageDialog(true)
        setIsAspectDialogOpen(false)
        toast({
          title: "Imagen generada",
          description: `Se generaron ${imagesToShow.length} imagen(es). Selecciona una para confirmar.`,
        })
      } else {
        // Si no hay imágenes inmediatas, iniciar polling
        setIsAspectDialogOpen(false)
        toast({
          title: "Solicitud enviada",
          description: "Generando imagen con IA. Esto puede tardar unos minutos...",
        })

        pollingStartTimeRef.current = Date.now()
        pollingIntervalRef.current = setInterval(() => {
          if (pollingStartTimeRef.current && Date.now() - pollingStartTimeRef.current > 120000) {
            if (pollingIntervalRef.current) {
              clearInterval(pollingIntervalRef.current)
              pollingIntervalRef.current = null
            }
            pollingStartTimeRef.current = null
            setIsGeneratingImage(false)
            toast({
              title: "Tiempo de espera agotado",
              description: "No se recibió respuesta en 2 minutos. Por favor, intenta de nuevo.",
              variant: "destructive",
            })
            return
          }
          checkForImages()
        }, 3000)
      }
    } catch (error) {
      console.error("Error generating image:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "No se pudo generar la imagen",
        variant: "destructive",
      })
    } finally {
      setIsGeneratingImage(false)
    }
  }

  // Estado local para la URL de la imagen destacada
  const [imageUrl, setImageUrl] = useState(options?.url_imagen || "")

  // Función para verificar si n8n regresó la información de la imagen confirmada
  const checkForConfirmedImage = async () => {
    try {
      const response = await fetch(`/api/n8n/image-confirmation-completed?video_id=${encodeURIComponent(id)}`)
      
      if (!response.ok) {
        console.error("Error en la respuesta:", response.status)
        return
      }

      const data = await response.json()
      console.log("Datos recibidos del polling de confirmación:", data)

      if (data.success && data.ready && data.image_url) {
        // Limpiar polling
        if (confirmationPollingIntervalRef.current) {
          clearInterval(confirmationPollingIntervalRef.current)
          confirmationPollingIntervalRef.current = null
        }
        confirmationPollingStartTimeRef.current = null

        // Actualizar solo la imagen en la interfaz (sin tocar la base de datos)
        // Similar a como lo hace handleUpdateImageUrl pero sin llamar al endpoint
        setImageUrl(data.image_url)
        if (options) options.url_imagen = data.image_url
        setImageLoading(true)
        setImageError(false)

        toast({
          title: "Imagen actualizada",
          description: "La imagen destacada se ha actualizado correctamente.",
        })
      }
    } catch (error) {
      console.error("Error verificando imagen confirmada:", error)
    }
  }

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
      case "noticias":
        return "Nota Automatizada"
      case "general":
        return "Nota General"
      case "automated_note":
        return "Nota Automatizada"
      case "note":
        return "Nota"
      default:
        return "Nota"
    }
  }

  const getDisplayValue = (value: unknown) => {
    if (typeof value === "boolean") {
      return value ? "Sí" : "No"
    }

    if (value === null || value === undefined) {
      return "N/A"
    }

    if (typeof value === "string") {
      const trimmed = value.trim()
      return trimmed.length ? trimmed : "N/A"
    }

    return String(value)
  }

  const handleSave = async () => {
    try {
      setIsSaving(true)
      // Refrescar sesión antes de obtener el token
      await supabase.auth.refreshSession()
      const session = await supabase.auth.getSession()
      const token = session?.data?.session?.access_token

      if (!token) {
        toast({
          title: "Error de autenticación",
          description: "Debes iniciar sesión para guardar los cambios",
          variant: "destructive",
        })
        return
      }

      toast({
        title: "Guardando...",
        description: "Actualizando la nota",
      })

      const response = await fetch(`/api/notes/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: editedTitle,
          content: editedContent,
          type: type,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Error al guardar los cambios")
      }

      const result = await response.json()

      if (result.success) {
        setIsEditing(false)
        setCurrentTitle(editedTitle)

        if (options) {
          options.title = editedTitle
          options.contenido_nota = editedContent
        }

        toast({
          title: "Nota actualizada",
          description: "Los cambios se han guardado correctamente",
        })
      } else {
        throw new Error(result.error || "Error al guardar los cambios")
      }
    } catch (error) {
      console.error("Error al guardar:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "No se pudieron guardar los cambios",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleCopyContent = () => {
    const contentToCopy = editedContent || options?.contenido_nota || ""
    navigator.clipboard.writeText(contentToCopy)
    toast({
      title: "Contenido copiado",
      description: "El contenido se ha copiado al portapapeles",
    })
  }

  const handleDownloadNote = () => {
    const content = editedContent || options?.contenido_nota || ""
    const blob = new Blob([content], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `${title}.txt`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)

    toast({
      title: "Nota descargada",
      description: "La nota se ha descargado correctamente",
    })
  }

  const handleUpdateImageUrl = async () => {
    if (!newImageUrl.trim()) return
    setUpdatingImage(true)

    try {
      // Refrescar sesión antes de obtener el token
      await supabase.auth.refreshSession()
      const session = await supabase.auth.getSession()
      const token = session?.data?.session?.access_token

      if (!token) {
        toast({
          title: "Error de autenticación",
          description: "Debes iniciar sesión para actualizar la imagen",
          variant: "destructive",
        })
        return
      }

      const response = await fetch(`/api/notes/${options?.id}/update-image`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ url_imagen: newImageUrl.trim() }),
      })

      const responseData = await response.json()

      if (!response.ok) {
        throw new Error(responseData.error || "No se pudo actualizar la imagen")
      }

      setImageUrl(newImageUrl.trim())
      if (options) options.url_imagen = newImageUrl.trim()
      setShowImageDialog(false)
      setNewImageUrl("")
      setImageLoading(true)
      setImageError(false)
      toast({ title: "Imagen actualizada", description: "La imagen destacada se ha actualizado correctamente" })
    } catch (error) {
      console.error("Error actualizando imagen:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "No se pudo actualizar la imagen",
        variant: "destructive",
      })
    } finally {
      setUpdatingImage(false)
    }
  }

  return (
    <div className="container mx-auto py-8">
      <Button variant="ghost" onClick={onBack} className="mb-6">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Volver
      </Button>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                {isEditing ? (
                  <Textarea
                    value={editedTitle}
                    onChange={(e) => setEditedTitle(e.target.value)}
                    className="text-2xl font-bold border-none p-0 resize-none min-h-[2.5rem]"
                    placeholder="Título de la nota..."
                  />
                ) : (
                  <CardTitle className="text-2xl">{currentTitle}</CardTitle>
                )}
                <CardDescription className="mt-2">
                  <div className="flex items-center gap-4 text-sm">
                    <span className="flex items-center gap-1">
                      <User className="h-4 w-4" />
                      ID: {user_id}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(created_at).toLocaleDateString()}
                    </span>
                  </div>
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="flex items-center gap-1">
                  <Newspaper className="h-3 w-3" />
                  {getTypeText(type)}
                </Badge>
                <Badge className={getStatusColor(status)}>{getStatusText(status)}</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Contenido de la Nota
                  </h3>
                  <div className="flex gap-2">
                    {!isEditing && (
                      <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Editar
                      </Button>
                    )}
                    {isEditing && (
                      <Button size="sm" onClick={handleSave} disabled={isSaving}>
                        <Save className="h-4 w-4 mr-2" />
                        {isSaving ? "Guardando..." : "Guardar"}
                      </Button>
                    )}
                    <Button variant="outline" size="sm" onClick={handleCopyContent}>
                      <Copy className="h-4 w-4 mr-2" />
                      Copiar
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleDownloadNote}>
                      <Download className="h-4 w-4 mr-2" />
                      Descargar
                    </Button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-md font-medium text-muted-foreground flex items-center gap-2">
                      <Newspaper className="h-4 w-4" />
                      Imagen Destacada
                    </h4>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsAspectDialogOpen(true)}
                        disabled={isGeneratingImage}
                      >
                        {isGeneratingImage ? "Generando..." : "Generar imagen con IA"}
                      </Button>
                      {imageUrl && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const link = document.createElement("a")
                            link.href = imageUrl
                            link.download = `imagen-${title}.jpg`
                            link.target = "_blank"
                            document.body.appendChild(link)
                            link.click()
                            document.body.removeChild(link)
                            toast({
                              title: "Imagen descargada",
                              description: "La imagen se ha descargado correctamente",
                            })
                          }}
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Descargar Imagen
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setShowImageDialog(true)
                          setNewImageUrl(imageUrl)
                        }}
                      >
                        Agregar o Cambiar Imagen Destacada
                      </Button>
                    </div>
                  </div>
                  {imageUrl && (
                    <>
                      {/* Envolvemos en un div clickable */}
                      <div 
                        className="relative group cursor-pointer overflow-hidden rounded-lg shadow-md"
                        onClick={() => setIsZoomOpen(true)} // <--- AQUÍ ESTÁ LA MAGIA
                      >
                        {imageLoading && (
                          <div className="w-full h-64 bg-muted flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                          </div>
                        )}
                        
                        <img
                          src={imageUrl || "/placeholder.svg"}
                          alt={`Imagen destacada de ${title}`}
                          className={`w-full max-h-96 object-cover transition-all duration-300 group-hover:scale-105 ${imageLoading ? "hidden" : ""}`}
                          onLoad={() => { setImageLoading(false); setImageError(false); }}
                          onError={() => { setImageLoading(false); setImageError(true); }}
                        />

                        {/* Overlay corregido: pointer-events-none permite que el click pase, 
                            pero como el padre tiene el onClick, ya no es estrictamente necesario, 
                            aún así es buena práctica */}
                        {!imageLoading && !imageError && (
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/70 text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 backdrop-blur-sm transform translate-y-2 group-hover:translate-y-0">
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
                              Clic para ampliar
                            </div>
                          </div>
                        )}
                      </div>

                      {/* MODAL DE ZOOM (Agrégalo justo debajo del div de la imagen) */}
                      <Dialog open={isZoomOpen} onOpenChange={setIsZoomOpen}>
                        <DialogContent className="max-w-[90vw] max-h-[90vh] p-0 overflow-hidden bg-black/90 border-none">
                          <div className="relative w-full h-full flex items-center justify-center p-4">
                            {/* Botón cerrar */}
                            <button 
                              onClick={() => setIsZoomOpen(false)}
                              className="absolute top-4 right-4 z-50 p-2 bg-black/50 hover:bg-white/20 rounded-full text-white transition-colors"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                            </button>
                            
                            <img
                              src={imageUrl}
                              alt={title}
                              className="max-w-full max-h-[85vh] object-contain rounded-md"
                            />
                          </div>
                        </DialogContent>
                      </Dialog>
                    </>
                  )}
                </div>

                <div className="bg-muted rounded-lg p-4 min-h-[200px]">
                  {isEditing ? (
                    <Textarea
                      value={editedContent}
                      onChange={(e) => setEditedContent(e.target.value)}
                      className="min-h-[180px] border-none bg-transparent resize-none"
                      placeholder="Contenido de la nota..."
                    />
                  ) : (
                    <div className="whitespace-pre-wrap text-sm">
                      {editedContent || options?.contenido_nota || "No hay contenido disponible"}
                    </div>
                  )}
                </div>
              </div>

              {options && (
                <div>
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Configuración de la Nota
                  </h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    {Object.entries(options).map(([key, value]) => {
                      if (
                        key === "id" ||
                        key === "video_id" ||
                        key === "created_at" ||
                        key === "updated_at" ||
                        key === "contenido_nota" ||
                        key === "variantes_redaccion"
                      ) {
                        return null
                      }
                      const displayValue = getDisplayValue(value)
                      if (displayValue === "N/A") {
                        return null
                      }
                      return (
                        <div key={key} className="space-y-1">
                          <dt className="text-sm font-medium text-muted-foreground">
                            {key.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                          </dt>
                          <dd className="text-sm">
                            {displayValue}
                          </dd>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={showImageDialog} onOpenChange={setShowImageDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cambiar Imagen Destacada</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              placeholder="Pega la URL de la nueva imagen..."
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              disabled={updatingImage}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowImageDialog(false)} disabled={updatingImage}>
              Cancelar
            </Button>
            <Button onClick={handleUpdateImageUrl} disabled={updatingImage || !newImageUrl.trim()}>
              {updatingImage ? "Actualizando..." : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog
        open={isAspectDialogOpen}
        onOpenChange={(open) => {
          setIsAspectDialogOpen(open)
          // No detener el polling al cerrar el diálogo, solo cerrar el diálogo
          // El polling debe continuar hasta que las imágenes estén listas o se agote el tiempo
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generar imagen con IA</DialogTitle>
            <DialogDescription>Selecciona el aspect ratio que prefieras para la imagen generada.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="aspect_ratio">Aspect Ratio</Label>
              <Select
                value={selectedAspectRatio}
                onValueChange={(value) => setSelectedAspectRatio(value)}
                disabled={isGeneratingImage}
              >
                <SelectTrigger id="aspect_ratio">
                  <SelectValue placeholder="Selecciona un aspecto" />
                </SelectTrigger>
                <SelectContent>
                  {ASPECT_RATIO_OPTIONS.map((ratio) => (
                    <SelectItem key={ratio} value={ratio}>
                      {ratio}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="image_prompt">Image Prompt</Label>
              <Textarea
                id="image_prompt"
                value={imagePrompt}
                onChange={(e) => setImagePrompt(e.target.value)}
                disabled={isGeneratingImage}
                placeholder="Describe brevemente la imagen que quieres generar..."
                className="min-h-[100px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                // Detener polling si está activo
                if (pollingIntervalRef.current) {
                  clearInterval(pollingIntervalRef.current)
                  pollingIntervalRef.current = null
                  pollingStartTimeRef.current = null
                  setIsGeneratingImage(false)
                }
                setIsAspectDialogOpen(false)
              }}
              disabled={isGeneratingImage}
            >
              Cancelar
            </Button>
            <Button onClick={() => handleGenerateImage(selectedAspectRatio)} disabled={isGeneratingImage}>
              {isGeneratingImage ? "Generando..." : "Crear imagen con IA"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={showGeneratedImageDialog} onOpenChange={setShowGeneratedImageDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {generatedImages.length === 1 ? "Imagen generada" : `Imágenes generadas (${generatedImages.length})`}
            </DialogTitle>
            <DialogDescription>Selecciona una imagen para confirmar y usarla como imagen destacada.</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-4">
            {generatedImages.length ? (
              <div className="grid gap-6 md:grid-cols-1">
                {generatedImages.map((image, index) => {
                  const isSelected = selectedImageUrl === image.url
                  return (
                    <div
                      key={image.url}
                      className={`space-y-3 border-2 rounded-lg p-4 cursor-pointer transition-all ${
                        isSelected
                          ? "border-primary bg-primary/5 shadow-md"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => setSelectedImageUrl(image.url)}
                    >
                      <div className="relative">
                        <img
                          src={image.url}
                          alt={`Imagen generada ${index + 1}`}
                          className="w-full rounded-lg object-contain max-h-96"
                        />
                        {isSelected && (
                          <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-2">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-5 w-5"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                            >
                              <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                        {image.content_type && <span>Tipo: {image.content_type}</span>}
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-pink-600 border-pink-200 hover:bg-pink-50"
                          onClick={(e) => {
                            e.stopPropagation()
                            window.open(image.url, "_blank")
                          }}
                        >
                          Abrir en nueva pestaña
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No se recibió ninguna imagen de la generación.</p>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowGeneratedImageDialog(false)
                setSelectedImageUrl(null)
              }}
              disabled={isConfirmingImage}
            >
              Cancelar
            </Button>
            <Button
              onClick={async () => {
                if (!selectedImageUrl) {
                  toast({
                    title: "Selecciona una imagen",
                    description: "Por favor, selecciona una imagen antes de confirmar.",
                    variant: "destructive",
                  })
                  return
                }

                setIsConfirmingImage(true)
                try {
                  // Construir la URL del webhook de completado
                  const baseUrl = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"
                  const completionWebhookUrl = `${baseUrl}/api/n8n/image-confirmation-completed?video_id=${encodeURIComponent(id)}`

                  const response = await fetch("https://proyectoaiella.app.n8n.cloud/webhook/imagen_confirmacion", {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                      image_url: selectedImageUrl,
                      user_id: user_id,
                      video_id: id,
                      completion_webhook_url: completionWebhookUrl,
                    }),
                  })

                  // Verificar si la respuesta es HTML (error de Cloudflare o timeout)
                  const contentType = response.headers.get("content-type") || ""
                  const responseText = await response.text()

                  console.log("Respuesta de n8n:", {
                    status: response.status,
                    contentType,
                    responseText: responseText.substring(0, 200),
                  })

                  // Verificar si la respuesta contiene el error de "Unused Respond to Webhook"
                  // Esto es normal cuando n8n usa webhooks de completado asíncronos
                  const isUnusedWebhookError = responseText.includes("Unused Respond to Webhook") || 
                                               responseText.toLowerCase().includes("unused respond to webhook")

                  // Si es el error de "Unused Respond to Webhook", es normal y continuamos
                  // Esto significa que n8n procesará la solicitud de forma asíncrona
                  if (isUnusedWebhookError) {
                    console.log("Respuesta de n8n indica webhook asíncrono (normal), continuando con polling...")
                    
                    // Actualizar la imagen destacada en la base de datos (mismo proceso que handleUpdateImageUrl)
                    try {
                      await supabase.auth.refreshSession()
                      const session = await supabase.auth.getSession()
                      const token = session?.data?.session?.access_token

                      if (token) {
                        const updateResponse = await fetch(`/api/notes/${options?.id}/update-image`, {
                          method: "PUT",
                          headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`,
                          },
                          body: JSON.stringify({ url_imagen: selectedImageUrl.trim() }),
                        })

                        const updateResponseData = await updateResponse.json()

                        if (updateResponse.ok) {
                          setImageUrl(selectedImageUrl.trim())
                          if (options) options.url_imagen = selectedImageUrl.trim()
                          setImageLoading(true)
                          setImageError(false)
                        }
                      }
                    } catch (updateError) {
                      console.error("Error actualizando imagen destacada:", updateError)
                      // No mostramos error al usuario para no interrumpir el flujo de n8n
                    }
                    
                    setShowGeneratedImageDialog(false)
                    setSelectedImageUrl(null)

                    toast({
                      title: "Imagen confirmada",
                      description: "La imagen seleccionada ha sido enviada. Esperando respuesta de n8n...",
                    })

                    // Iniciar polling para verificar cuando n8n regrese la información
                    confirmationPollingStartTimeRef.current = Date.now()
                    confirmationPollingIntervalRef.current = setInterval(() => {
                      // Verificar si han pasado 2 minutos (120 segundos)
                      if (confirmationPollingStartTimeRef.current && Date.now() - confirmationPollingStartTimeRef.current > 120000) {
                        if (confirmationPollingIntervalRef.current) {
                          clearInterval(confirmationPollingIntervalRef.current)
                          confirmationPollingIntervalRef.current = null
                        }
                        confirmationPollingStartTimeRef.current = null
                        toast({
                          title: "Tiempo de espera agotado",
                          description: "No se recibió respuesta en 2 minutos.",
                          variant: "destructive",
                        })
                        return
                      }
                      checkForConfirmedImage()
                    }, 3000) // Verificar cada 3 segundos
                    return
                  }

                  if (contentType.includes("text/html") || responseText.trim().startsWith("<!DOCTYPE")) {
                    console.warn("Respuesta HTML recibida (posible timeout de Cloudflare)")
                    
                    // Actualizar la imagen destacada en la base de datos (mismo proceso que handleUpdateImageUrl)
                    try {
                      await supabase.auth.refreshSession()
                      const session = await supabase.auth.getSession()
                      const token = session?.data?.session?.access_token

                      if (token) {
                        const updateResponse = await fetch(`/api/notes/${options?.id}/update-image`, {
                          method: "PUT",
                          headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`,
                          },
                          body: JSON.stringify({ url_imagen: selectedImageUrl.trim() }),
                        })

                        const updateResponseData = await updateResponse.json()

                        if (updateResponse.ok) {
                          setImageUrl(selectedImageUrl.trim())
                          if (options) options.url_imagen = selectedImageUrl.trim()
                          setImageLoading(true)
                          setImageError(false)
                        }
                      }
                    } catch (updateError) {
                      console.error("Error actualizando imagen destacada:", updateError)
                      // No mostramos error al usuario para no interrumpir el flujo de n8n
                    }
                    
                    setShowGeneratedImageDialog(false)
                    setSelectedImageUrl(null)

                    toast({
                      title: "Imagen confirmada",
                      description: "La imagen seleccionada ha sido enviada. Esperando respuesta de n8n...",
                    })

                    // Iniciar polling para verificar cuando n8n regrese la información
                    confirmationPollingStartTimeRef.current = Date.now()
                    confirmationPollingIntervalRef.current = setInterval(() => {
                      // Verificar si han pasado 2 minutos (120 segundos)
                      if (confirmationPollingStartTimeRef.current && Date.now() - confirmationPollingStartTimeRef.current > 120000) {
                        if (confirmationPollingIntervalRef.current) {
                          clearInterval(confirmationPollingIntervalRef.current)
                          confirmationPollingIntervalRef.current = null
                        }
                        confirmationPollingStartTimeRef.current = null
                        toast({
                          title: "Tiempo de espera agotado",
                          description: "No se recibió respuesta en 2 minutos.",
                          variant: "destructive",
                        })
                        return
                      }
                      checkForConfirmedImage()
                    }, 3000) // Verificar cada 3 segundos
                    return
                  }

                  if (!response.ok) {
                    let errorMessage = "Error al enviar la confirmación"
                    try {
                      const errorData = JSON.parse(responseText)
                      errorMessage = errorData.error || errorData.message || errorMessage
                    } catch {
                      errorMessage = `Error ${response.status}: ${responseText.substring(0, 100)}`
                    }
                    throw new Error(errorMessage)
                  }

                  // Actualizar la imagen destacada en la base de datos (mismo proceso que handleUpdateImageUrl)
                  try {
                    await supabase.auth.refreshSession()
                    const session = await supabase.auth.getSession()
                    const token = session?.data?.session?.access_token

                    if (token) {
                      const updateResponse = await fetch(`/api/notes/${options?.id}/update-image`, {
                        method: "PUT",
                        headers: {
                          "Content-Type": "application/json",
                          Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({ url_imagen: selectedImageUrl.trim() }),
                      })

                      const updateResponseData = await updateResponse.json()

                      if (updateResponse.ok) {
                        setImageUrl(selectedImageUrl.trim())
                        if (options) options.url_imagen = selectedImageUrl.trim()
                        setImageLoading(true)
                        setImageError(false)
                      }
                    }
                  } catch (updateError) {
                    console.error("Error actualizando imagen destacada:", updateError)
                    // No mostramos error al usuario para no interrumpir el flujo de n8n
                  }

                  setShowGeneratedImageDialog(false)
                  setSelectedImageUrl(null)

                  toast({
                    title: "Imagen confirmada",
                    description: "La imagen seleccionada ha sido enviada. Esperando respuesta de n8n...",
                  })

                  // Iniciar polling para verificar cuando n8n regrese la información
                  confirmationPollingStartTimeRef.current = Date.now()
                  confirmationPollingIntervalRef.current = setInterval(() => {
                    // Verificar si han pasado 2 minutos (120 segundos)
                    if (confirmationPollingStartTimeRef.current && Date.now() - confirmationPollingStartTimeRef.current > 120000) {
                      if (confirmationPollingIntervalRef.current) {
                        clearInterval(confirmationPollingIntervalRef.current)
                        confirmationPollingIntervalRef.current = null
                      }
                      confirmationPollingStartTimeRef.current = null
                      toast({
                        title: "Tiempo de espera agotado",
                        description: "No se recibió respuesta en 2 minutos.",
                        variant: "destructive",
                      })
                      return
                    }
                    checkForConfirmedImage()
                  }, 3000) // Verificar cada 3 segundos
                } catch (error) {
                  console.error("Error confirmando imagen:", error)
                  toast({
                    title: "Error",
                    description: error instanceof Error ? error.message : "No se pudo confirmar la imagen",
                    variant: "destructive",
                  })
                } finally {
                  setIsConfirmingImage(false)
                }
              }}
              disabled={isConfirmingImage || !selectedImageUrl}
            >
              {isConfirmingImage ? "Confirmando..." : "Confirmar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AutomatedNoteDetails
