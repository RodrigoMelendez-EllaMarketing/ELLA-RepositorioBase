"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Film, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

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

type Step = "form" | "confirm" | "video"

interface ContinuidadFormData {
  prompt: string
  aspect_ratio: string
  generate_audio: boolean
  resolution: string
}

interface VideoGuionContinuidadDialogProps {
  video: Video
  onClose: () => void
}

export function VideoGuionContinuidadDialog({ video, onClose }: VideoGuionContinuidadDialogProps) {
  const router = useRouter()

  const [step, setStep] = useState<Step>("form")
  const [customTitle, setCustomTitle] = useState<string>(video.title)
  const [formData, setFormData] = useState<ContinuidadFormData>({
    prompt: "",
    aspect_ratio: "9:16",
    generate_audio: true,
    resolution: "1080p",
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [modifiedPrompt, setModifiedPrompt] = useState<string>("")
  const [finalVideoUrl, setFinalVideoUrl] = useState<string | null>(null)
  const [continuidadItem, setContinuidadItem] = useState<any | null>(null)
  const [newVideoId, setNewVideoId] = useState<string | null>(null)
  const [newUserId, setNewUserId] = useState<string | null>(null)

  const handleChange = (field: keyof ContinuidadFormData, value: string | boolean) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSubmitInitial = async () => {
    setSubmitting(true)
    setError(null)

    try {
      // Primero crear el video en Supabase
      const createVideoRes = await fetch("/api/create-continuidad-guion-narrativo-video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: customTitle.trim() || video.title,
        }),
      })

      if (!createVideoRes.ok) {
        const createData = await createVideoRes.json().catch(() => ({}))
        throw new Error(createData.error || "No se pudo crear el video en la base de datos")
      }

      const createData = await createVideoRes.json()
      if (!createData.success || !createData.videoId || !createData.userId) {
        throw new Error("No se recibieron los datos del video creado")
      }

      // Guardar el videoId y userId del nuevo video
      setNewVideoId(createData.videoId)
      setNewUserId(createData.userId)

      // Ahora enviar a n8n con el nuevo videoId y userId
      const res = await fetch("/api/continuidad-guion-narrativo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mode: "initial",
          videoId: createData.videoId, // Usar el nuevo videoId
          userId: createData.userId, // Usar el nuevo userId
          title: customTitle.trim() || video.title,
          video_url: video.url, // URL del video original
          prompt: formData.prompt,
          image_url: null,
          aspect_ratio: formData.aspect_ratio,
          duration: null,
          generate_audio: formData.generate_audio,
          resolution: formData.resolution,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "No se pudo procesar la continuidad")
      }

      const data = await res.json()

      // n8n devuelve un array con 1 objeto como el que compartiste
      const item = Array.isArray(data) ? data[0] : data
      if (!item) {
        throw new Error("Respuesta inválida del servicio de continuidad")
      }

      setContinuidadItem(item)

      // Usamos el prompt que viene de n8n (o el original si no viene)
      const promptFromServer =
        item.prompt || item.fal_body?.prompt || formData.prompt
      setModifiedPrompt(promptFromServer)

      setStep("confirm")
    } catch (err: any) {
      console.error("Error al enviar datos de continuidad:", err)
      setError(err.message || "Ocurrió un error al procesar la continuidad")
    } finally {
      setSubmitting(false)
    }
  }

  const handleConfirm = async () => {
    if (!continuidadItem) return

    setSubmitting(true)
    setError(null)

    try {
      // Clonamos el objeto que vino de n8n y actualizamos el prompt
      const updatedItem = {
        ...continuidadItem,
        prompt: modifiedPrompt,
        fal_body: {
          ...(continuidadItem.fal_body || {}),
          prompt: modifiedPrompt,
        },
      }

      const res = await fetch("/api/continuidad-guion-narrativo-confirm", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          videoId: newVideoId || video.id, // Usar el nuevo videoId si existe
          userId: newUserId || video.user_id, // Usar el nuevo userId si existe
          title: customTitle.trim() || video.title,
          video_url: video.url,
          continuidad: updatedItem,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(
          data.error || "No se pudo confirmar la continuidad del video",
        )
      }

      // Cuando n8n termina el proceso y la API responde correctamente,
      // cerramos el diálogo y redirigimos al dashboard del cliente.
      onClose()
      router.push("/dashboard-client")
    } catch (err: any) {
      console.error("Error al confirmar la continuidad:", err)
      setError(err.message || "Ocurrió un error al confirmar la continuidad")
    } finally {
      setSubmitting(false)
    }
  }

  if (video.type !== "guion_narrativo") {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">
          La continuidad solo está disponible para videos de tipo guion narrativo.
        </p>
        <Button variant="outline" onClick={onClose}>
          Cerrar
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {error && (
        <p className="text-sm text-red-500">
          {error}
        </p>
      )}

      {step === "form" && (
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-muted-foreground">
                Título del nuevo video
              </label>
              <Input
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="Ingresa el título para el nuevo video..."
                className="text-sm"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-muted-foreground">
                Prompt de continuidad
              </label>
              <Textarea
                value={formData.prompt}
                onChange={(e) => handleChange("prompt", e.target.value)}
                placeholder="Describe la continuidad o la nueva versión del video que quieres generar..."
                rows={5}
                className="text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Relación de aspecto</label>
              <Select
                value={formData.aspect_ratio}
                onValueChange={(value) => handleChange("aspect_ratio", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona relación de aspecto" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="9:16">9:16 (Vertical)</SelectItem>
                  <SelectItem value="16:9">16:9 (Horizontal)</SelectItem>
                  <SelectItem value="1:1">1:1 (Cuadrado)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Resolución</label>
              <Select
                value={formData.resolution}
                onValueChange={(value) => handleChange("resolution", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona resolución" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="720p">720p</SelectItem>
                  <SelectItem value="1080p">1080p</SelectItem>
                  <SelectItem value="4k">4K</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Generar audio</label>
              <div className="flex items-center gap-3">
                <Input
                  type="checkbox"
                  checked={formData.generate_audio}
                  onChange={(e) => handleChange("generate_audio", e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-sm text-muted-foreground">
                  Incluir audio en el video generado
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button onClick={handleSubmitInitial} disabled={submitting || !formData.prompt.trim()}>
              {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Siguiente: generar prompt
            </Button>
          </div>
        </div>
      )}

      {step === "confirm" && continuidadItem && (
        <div className="space-y-6">
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Revisa y confirma los datos</h3>
            <p className="text-sm text-muted-foreground">
              Estos son los datos procesados por n8n. Puedes ajustar el prompt antes de confirmar.
            </p>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                Prompt final para el nuevo video
              </label>
              <Textarea
                value={modifiedPrompt}
                onChange={(e) => setModifiedPrompt(e.target.value)}
                rows={8}
                className="text-sm"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">
                Detalles técnicos
              </label>
              <div className="rounded-md border px-3 py-2 text-xs space-y-1 text-muted-foreground">
                <p>
                  <span className="font-semibold">Relación de aspecto:</span>{" "}
                  {continuidadItem.fal_body?.aspect_ratio || "N/A"}
                </p>
                <p>
                  <span className="font-semibold">Duración:</span>{" "}
                  {continuidadItem.fal_body?.duration || "N/A"}
                </p>
                <p>
                  <span className="font-semibold">Resolución:</span>{" "}
                  {continuidadItem.fal_body?.resolution || "N/A"}
                </p>
                <p>
                  <span className="font-semibold">Generar audio:</span>{" "}
                  {String(continuidadItem.fal_body?.generate_audio ?? "N/A")}
                </p>
              </div>
            </div>

            {continuidadItem.lastFrameUrl && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">
                  Frame inicial del nuevo video
                </label>
                <div className="w-full max-h-80 overflow-hidden rounded-md border bg-muted flex items-center justify-center">
                  <img
                    src={continuidadItem.lastFrameUrl}
                    alt="Frame inicial"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-between items-center">
            <Button variant="outline" onClick={() => setStep("form")}>
              Regresar
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button onClick={handleConfirm} disabled={submitting || !modifiedPrompt.trim()}>
                {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Confirmar
              </Button>
            </div>
          </div>
        </div>
      )}

      {step === "video" && (
        <div className="space-y-6">
          {finalVideoUrl ? (
            <div className="space-y-4">
              <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                <video src={finalVideoUrl} controls className="w-full rounded-lg aspect-video bg-black">
                  Tu navegador no soporta la reproducción de video.
                </video>
              </div>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <Film className="h-12 w-12 mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Aún no se ha recibido la URL del video generado. Una vez que n8n termine el flujo,
                podrás ver el video aquí.
              </p>
            </div>
          )}

          <div className="flex justify-between items-center">
            <Button variant="outline" onClick={() => setStep("prompt")}>
              Volver al prompt
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                onClose()
                router.push(`/video/${video.id}`)
              }}
            >
              Ir al detalle del video
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
