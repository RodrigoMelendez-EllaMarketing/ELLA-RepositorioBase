"use client"

import { useState, useEffect } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/components/ui/use-toast"
import type { GeneratedImage } from "@/lib/services/image-generation-service"
import { Play, Download, ImageIcon } from "lucide-react"

interface GeneratedImagesGalleryProps {
  videoId: string
}

export function GeneratedImagesGallery({ videoId }: GeneratedImagesGalleryProps) {
  const [images, setImages] = useState<GeneratedImage[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState<GeneratedImage | null>(null)

  useEffect(() => {
    if (videoId) {
      fetchImages()
    }
  }, [videoId])

  const fetchImages = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/generated-images?videoId=${videoId}`)
      const data = await response.json()

      if (data.success) {
        setImages(data.images || [])
      } else {
        console.error("Error al obtener imágenes:", data.error)
        toast({
          title: "Error",
          description: "No se pudieron cargar las imágenes generadas",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error al obtener imágenes:", error)
      toast({
        title: "Error",
        description: "No se pudieron cargar las imágenes generadas",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handlePlayVideo = (image: GeneratedImage) => {
    if (!image.short_video_url) {
      toast({
        title: "Video no disponible",
        description: "Este video corto aún no ha sido generado",
        variant: "default",
      })
      return
    }

    // Abrir el video en una nueva pestaña
    window.open(image.short_video_url, "_blank")
  }

  const handleDownloadImage = (image: GeneratedImage) => {
    // Descargar la imagen
    const link = document.createElement("a")
    link.href = image.image_url
    link.download = `escena-${image.scene_number}.jpg`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const handleViewImage = (image: GeneratedImage) => {
    setSelectedImage(image)
  }

  const handleCloseModal = () => {
    setSelectedImage(null)
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="overflow-hidden">
            <CardContent className="p-0">
              <Skeleton className="h-48 w-full" />
              <div className="p-4">
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
                <div className="flex justify-between mt-4">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-8 w-8 rounded-full" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (images.length === 0) {
    return (
      <div className="text-center py-8">
        <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-semibold text-gray-900">No hay imágenes generadas</h3>
        <p className="mt-1 text-sm text-gray-500">Aún no se han generado imágenes para este video.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {images.map((image) => (
          <Card key={image.id} className="overflow-hidden">
            <CardContent className="p-0">
              <div
                className="h-48 bg-cover bg-center cursor-pointer"
                style={{ backgroundImage: `url(${image.image_url})` }}
                onClick={() => handleViewImage(image)}
              />
              <div className="p-4">
                <h3 className="font-medium">Escena {image.scene_number}</h3>
                <p className="text-sm text-gray-500 line-clamp-2 mt-1">{image.prompt_image}</p>
                <div className="flex justify-between mt-4">
                  <Button variant="outline" size="icon" onClick={() => handleViewImage(image)} title="Ver imagen">
                    <ImageIcon className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleDownloadImage(image)}
                    title="Descargar imagen"
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={image.short_video_url ? "default" : "outline"}
                    size="icon"
                    onClick={() => handlePlayVideo(image)}
                    disabled={!image.short_video_url}
                    title={image.short_video_url ? "Ver video" : "Video no disponible"}
                  >
                    <Play className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Modal para ver la imagen en tamaño completo */}
      {selectedImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          onClick={handleCloseModal}
        >
          <div
            className="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b flex justify-between items-center">
              <h3 className="font-medium">Escena {selectedImage.scene_number}</h3>
              <Button variant="ghost" size="sm" onClick={handleCloseModal}>
                ✕
              </Button>
            </div>
            <div className="p-4 overflow-auto max-h-[70vh]">
              <img
                src={selectedImage.image_url || "/placeholder.svg"}
                alt={`Escena ${selectedImage.scene_number}`}
                className="max-w-full h-auto"
              />
              <div className="mt-4">
                <h4 className="font-medium">Prompt utilizado:</h4>
                <p className="text-sm mt-1">{selectedImage.prompt_image}</p>
              </div>
            </div>
            <div className="p-4 border-t flex justify-end gap-2">
              <Button variant="outline" onClick={() => handleDownloadImage(selectedImage)}>
                <Download className="h-4 w-4 mr-2" />
                Descargar imagen
              </Button>
              {selectedImage.short_video_url && (
                <Button onClick={() => handlePlayVideo(selectedImage)}>
                  <Play className="h-4 w-4 mr-2" />
                  Ver video
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
