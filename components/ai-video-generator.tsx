"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/components/ui/use-toast"
import { Download, Check, Wand2 } from "lucide-react"
import { VideoAIService, type VideoGenerationPrompt } from "@/lib/services/video-ai-service"

interface AIVideoGeneratorProps {
  options: any
  onComplete: (video: any) => void
  onClose: () => void
}

export function AIVideoGenerator({ options, onComplete, onClose }: AIVideoGeneratorProps) {
  const { toast } = useToast()
  const [step, setStep] = useState<"prompt" | "processing" | "complete">("prompt")
  const [progress, setProgress] = useState(0)
  const [generatedVideo, setGeneratedVideo] = useState<any>(null)
  const [prompt, setPrompt] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Generar un prompt inicial basado en las opciones
  useState(() => {
    const generatedPrompt = VideoAIService.createPromptFromOptions(options)
    setPrompt(generatedPrompt.prompt)
  }, [options])

  const handleGenerateVideo = async () => {
    if (!prompt.trim()) {
      toast({
        variant: "destructive",
        title: "Prompt requerido",
        description: "Por favor, proporciona un prompt para generar el video.",
      })
      return
    }

    setIsSubmitting(true)
    setStep("processing")
    setProgress(0)

    // Simulamos el progreso
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval)
          return 90
        }
        return prev + 2
      })
    }, 200)

    try {
      // Creamos el objeto de prompt
      const promptObj: VideoGenerationPrompt = {
        prompt: prompt,
        duration: options.duration
          ? options.duration.replace("s", " seconds").replace("min", " minutes")
          : "30 seconds",
        style: options.format || "modern",
        aspectRatio: "9:16",
      }

      // Llamamos al servicio
      const result = await VideoAIService.generateVideo(promptObj)

      // Completamos el progreso
      clearInterval(interval)
      setProgress(100)

      // Guardamos el resultado
      setGeneratedVideo(result)

      // Esperamos un momento para mostrar el 100%
      setTimeout(() => {
        setStep("complete")
      }, 1000)

      toast({
        title: "¡Video generado con éxito!",
        description: "Tu video ha sido generado con IA.",
      })
    } catch (error) {
      console.error("Error al generar video:", error)
      clearInterval(interval)

      toast({
        variant: "destructive",
        title: "Error",
        description: "Ocurrió un error al generar el video. Por favor, intenta de nuevo.",
      })

      setStep("prompt")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDownload = () => {
    if (!generatedVideo) return

    // Crear un elemento <a> temporal
    const link = document.createElement("a")
    link.href = generatedVideo.url
    link.target = "_blank"
    link.download = `ai-video-${generatedVideo.id}.mp4`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast({
      title: "Descarga iniciada",
      description: "Tu video se está descargando.",
    })
  }

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="flex justify-between items-center">
          <span>
            {step === "prompt" && "Generar video con IA"}
            {step === "processing" && "Procesando video con IA"}
            {step === "complete" && "¡Video generado con éxito!"}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {step === "prompt" && (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="prompt">Prompt para la generación del video</Label>
              <Textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe el video que quieres generar..."
                className="min-h-[150px]"
              />
              <p className="text-sm text-muted-foreground">
                Describe con detalle el video que deseas generar. Incluye información sobre el estilo, contenido,
                movimientos de cámara, etc.
              </p>
            </div>

            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button
                onClick={handleGenerateVideo}
                disabled={isSubmitting || !prompt.trim()}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Wand2 className="mr-2 h-4 w-4" />
                Generar con IA
              </Button>
            </div>
          </div>
        )}

        {step === "processing" && (
          <div className="py-8 space-y-6">
            <div className="text-center space-y-4">
              <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
              <h3 className="text-xl font-medium">Generando video con IA</h3>
              <p className="text-muted-foreground">Estamos procesando tu solicitud. Esto puede tomar unos minutos...</p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progreso</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </div>
        )}

        {step === "complete" && (
          <div className="py-8 space-y-6">
            <div className="text-center space-y-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 text-green-600">
                <Check className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-medium">¡Video generado con éxito!</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Tu video ha sido generado con IA y está listo para ser descargado.
              </p>
            </div>

            <div className="aspect-video rounded-lg overflow-hidden max-w-md mx-auto">
              <img
                src={generatedVideo?.thumbnailUrl || "/placeholder.svg?height=360&width=640"}
                alt="Video generado"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex justify-center gap-4">
              <Button variant="outline" onClick={onClose}>
                Cerrar
              </Button>
              <Button onClick={handleDownload} className="bg-blue-600 hover:bg-blue-700">
                <Download className="mr-2 h-4 w-4" />
                Descargar video
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
