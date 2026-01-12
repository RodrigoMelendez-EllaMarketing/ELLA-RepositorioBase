"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, ChevronRight, Plus, Minus, Check, Video, Users, Volume2, FileText, Loader2 } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { useRouter } from "next/navigation"
import { useUserStore } from "@/lib/store/user-store"
import { toast } from "sonner"
import { useEffect } from "react"
import { supabase } from "@/lib/supabase/client"
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip"
import { Info } from "lucide-react"

interface ClipData {
  personaje_principal: string
  movimientos_personaje: string
  escenario: string
  angulo_camara: string
  guion_personaje: string
  tipo_luz: string
  efectos_sonido: string
}

export default function VideoGuionNarrativoPage() {
  const router = useRouter()
  const { isAuthenticated } = useUserStore()
  const { user } = useUserStore()
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [reviewItems, setReviewItems] = useState<any[] | null>(null)
  const [editedReviewItems, setEditedReviewItems] = useState<any[] | null>(null)
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [pendingVideoId, setPendingVideoId] = useState<string | null>(null)
  const [productionLoading, setProductionLoading] = useState(false)

  // Form data
  const [title, setTitle] = useState("")
  const [cantidadClips, setCantidadClips] = useState(1)
  const [seed, setSeed] = useState<number | null>(null)
  const [conAudio, setConAudio] = useState(true)
  const [clips, setClips] = useState<ClipData[]>([
    {
      personaje_principal: "",
      movimientos_personaje: "",
      escenario: "",
      angulo_camara: "",
      guion_personaje: "",
      tipo_luz: "",
      efectos_sonido: "",
    },
  ])
  // Redirigir si no está autenticado
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth")
    }
  }, [isAuthenticated, router])

  // Forzar 1 clip (por compatibilidad si viene otro valor)
  useEffect(() => {
    setCantidadClips(1)
  }, [])

  const steps = [
    { number: 1, title: "Título", description: "Nombre del video", icon: Video },
    { number: 2, title: "Detalles", description: "Configuración por clip", icon: FileText },
    { number: 3, title: "Audio", description: "Configuración de audio", icon: Volume2 },
    { number: 4, title: "Clips", description: "Cantidad de clips", icon: Users },
  ]

  const angulosCamara = [
    "Cámara estática (enfoque directo)",
    "Acercamiento lento (dolly in)",
    "Paneo suave hacia la izquierda",
    "Paneo dinámico hacia la derecha",
    "Giro 360° dramático",
    "Cámara en mano (estilo realista)",
    "Toma cenital (desde arriba)",
    "Perspectiva en movimiento (tracking shot)",
  ]

  // Agregar estado para idioma de voz
  const [idiomaVoz, setIdiomaVoz] = useState("")
  const [idiomaVozCustom, setIdiomaVozCustom] = useState("")

  // Agregar estado para referencia estética
  const [referenciaEstetica, setReferenciaEstetica] = useState("")
  const [referenciaEsteticaCustom, setReferenciaEsteticaCustom] = useState("")

  // Update clips array when cantidad changes
  const updateCantidadClips = (newCantidad: number) => {
    setCantidadClips(newCantidad)
    const newClips = [...clips]

    if (newCantidad > clips.length) {
      // Add new clips
      for (let i = clips.length; i < newCantidad; i++) {
        newClips.push({
          personaje_principal: "",
          movimientos_personaje: "",
          escenario: "",
          angulo_camara: "",
          guion_personaje: "",
          tipo_luz: "",
          efectos_sonido: "",
        })
      }
    } else {
      // Remove excess clips
      newClips.splice(newCantidad)
    }

    setClips(newClips)
    setClipsCustom((prev) => {
      const newArr = [...prev]
      if (newCantidad > prev.length) {
        for (let i = prev.length; i < newCantidad; i++) {
          newArr.push({
            angulo_camara: "",
            tipo_luz: "",
            efectos_sonido: "",
          })
        }
      } else if (newCantidad < prev.length) {
        newArr.splice(newCantidad)
      }
      return newArr
    })
  }

  const updateClip = (index: number, field: keyof ClipData, value: string) => {
    const newClips = [...clips]
    newClips[index] = { ...newClips[index], [field]: value }
    setClips(newClips)
  }

  const [clipsCustom, setClipsCustom] = useState(
    clips.map(() => ({
      angulo_camara: "",
      tipo_luz: "",
      efectos_sonido: "",
    })),
  )

  // Sincronizar clipsCustom si cambia la cantidad de clips
  useEffect(() => {
    setClipsCustom((prev) => {
      const newArr = [...prev]
      if (clips.length > prev.length) {
        for (let i = prev.length; i < clips.length; i++) {
          newArr.push({
            angulo_camara: "",
            tipo_luz: "",
            efectos_sonido: "",
          })
        }
      } else if (clips.length < prev.length) {
        newArr.splice(clips.length)
      }
      return newArr
    })
  }, [clips.length])

  const updateClipCustom = (index: number, field: keyof (typeof clipsCustom)[0], value: string) => {
    setClipsCustom((prev) => {
      const newArr = [...prev]
      newArr[index] = { ...newArr[index], [field]: value }
      return newArr
    })
  }

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return title.trim() !== ""
      case 2:
        return clips.every((clip) => clip.personaje_principal.trim() !== "" && clip.guion_personaje.trim() !== "")
      case 3:
        return true // Audio step is always valid
      case 4:
        return cantidadClips >= 1 && cantidadClips <= 7
      default:
        return false
    }
  }

  const canNavigateToStep = (step: number): boolean => {
    if (step <= currentStep) return true
    for (let i = 1; i < step; i++) {
      if (!validateStep(i)) return false
    }
    return true
  }

  const nextStep = () => {
    if (validateStep(currentStep) && currentStep < 4) {
      setCurrentStep(currentStep + 1)
    } else if (!validateStep(currentStep)) {
      toast.error("Por favor completa todos los campos requeridos")
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const goToStep = (step: number) => {
    if (canNavigateToStep(step)) {
      setCurrentStep(step)
    }
  }

  const handleSubmit = async () => {
    if (!validateStep(4)) {
      toast.error("Por favor completa todos los campos requeridos")
      return
    }

    if (!user) {
      toast.error("Debes iniciar sesión para crear un video")
      router.push("/auth")
      return
    }

    setIsLoading(true)

    try {
      // Paso 1: Crear el video y obtener el videoId
      const session = await supabase.auth.getSession()
      const token = session?.data?.session?.access_token
      const createVideoRes = await fetch("/api/create-guion-narrativo", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ title }),
      })
      const createVideoData = await createVideoRes.json()
      if (!createVideoRes.ok || !createVideoData.success) {
        throw new Error(createVideoData.error || "Error al crear el video")
      }
      const videoId = createVideoData.videoId

      // Mapear los clips para reemplazar los valores 'otro' por el custom
      const clipsToSend = clips.map((clip, i) => ({
        ...clip,
        angulo_camara: clip.angulo_camara === "otro" ? clipsCustom[i]?.angulo_camara : clip.angulo_camara,
        tipo_luz: clip.tipo_luz === "otro" ? clipsCustom[i]?.tipo_luz : clip.tipo_luz,
        efectos_sonido: clip.efectos_sonido === "otro" ? clipsCustom[i]?.efectos_sonido : clip.efectos_sonido,
      }))
      // Validar seed final según tu lógica
      const finalSeed =
        Number.isInteger(seed) && seed !== null && seed >= 0 && seed <= 2147483647
          ? seed
          : Math.floor(Math.random() * 1_000_000_000)

      // Paso 2: Insertar las opciones usando el videoId
      const createOptionsRes = await fetch("/api/create-guion-narrativo", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({
          video_id: videoId,
          cantidad_clips: cantidadClips,
          con_audio: conAudio,
          clips: clipsToSend,
          seed: finalSeed,
          ...(conAudio ? { idioma_voz: idiomaVoz === "otro" ? idiomaVozCustom : idiomaVoz } : {}),
          referencia_estetica: referenciaEstetica === "otro" ? referenciaEsteticaCustom : referenciaEstetica,
        }),
      })
      const createOptionsData = await createOptionsRes.json()
      if (!createOptionsRes.ok || !createOptionsData.success) {
        throw new Error(createOptionsData.error || "Error al crear las opciones del video")
      }

      // Si viene respuesta de revisión (human-in-the-loop), mostrar popup
      if (createOptionsData.reviewItems) {
        setReviewItems(
          Array.isArray(createOptionsData.reviewItems)
            ? createOptionsData.reviewItems
            : [createOptionsData.reviewItems],
        )
        setEditedReviewItems(
          Array.isArray(createOptionsData.reviewItems)
            ? JSON.parse(JSON.stringify(createOptionsData.reviewItems))
            : [createOptionsData.reviewItems],
        )
        if (createOptionsData.videoId) setPendingVideoId(createOptionsData.videoId)
        setReviewOpen(true)
        return // esperar confirmación del usuario
      }

      toast.success("Video creado exitosamente")
      router.push("/dashboard-client")
    } catch (error) {
      console.error("Error completo:", error)
      toast.error(error instanceof Error ? error.message : "Error al crear el video")
    } finally {
      setIsLoading(false)
    }
  }

  const getStepStatus = (step: number) => {
    if (step < currentStep) return "completed"
    if (step === currentStep) return "current"
    return "pending"
  }

  const renderProgressStepper = () => (
    <div className="w-full mb-8">
      <div className="flex items-center justify-between">
        {steps.map((step, index) => {
          const status = getStepStatus(step.number)
          const isClickable = canNavigateToStep(step.number)

          return (
            <div key={step.number} className="flex items-center flex-1">
              {/* Step Circle */}
              <div className="flex flex-col items-center">
                <button
                  onClick={() => goToStep(step.number)}
                  disabled={!isClickable}
                  className={`
                    w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all
                    ${
                      status === "completed"
                        ? "bg-green-500 text-white hover:bg-green-600"
                        : status === "current"
                          ? "bg-blue-500 text-white"
                          : isClickable
                            ? "bg-gray-200 text-gray-600 hover:bg-gray-300"
                            : "bg-gray-100 text-gray-400 cursor-not-allowed"
                    }
                  `}
                >
                  {status === "completed" ? <Check className="w-5 h-5" /> : <step.icon className="w-5 h-5" />}
                </button>
                <div className="mt-2 text-center">
                  <div className={`text-sm font-medium ${status === "current" ? "text-blue-600" : "text-gray-600"}`}>
                    {step.title}
                  </div>
                  <div className="text-xs text-gray-500 hidden sm:block">{step.description}</div>
                </div>
              </div>

              {/* Connector Line */}
              {index < steps.length - 1 && (
                <div className={`flex-1 h-0.5 mx-4 ${step.number < currentStep ? "bg-green-500" : "bg-gray-200"}`} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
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
                  <TooltipContent>
                    Escribe un título claro y descriptivo para tu video narrativo. Ejemplo: "La aventura del héroe
                    perdido".
                  </TooltipContent>
                </Tooltip>
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej: La aventura del héroe perdido"
                className="mt-2 text-base"
                required
              />
              <p className="text-sm text-gray-500 mt-1 font-medium">
                Escribe un título descriptivo para tu video narrativo
              </p>
            </div>
            <div>
              <Label
                htmlFor="referencia_estetica"
                className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
              >
                Referencia estética para el video
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-pointer text-blue-500">
                      <Info size={16} />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    Elige un estilo visual o referencia artística para inspirar el acabado del video.
                  </TooltipContent>
                </Tooltip>
              </Label>
              <Select
                value={referenciaEstetica}
                onValueChange={(value) => {
                  setReferenciaEstetica(value)
                  if (value !== "otro") setReferenciaEsteticaCustom("")
                }}
              >
                <SelectTrigger className="text-base">
                  <SelectValue placeholder="Selecciona la referencia estética" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cinematic, Photorealistic, 4k, High Production Value, Live Action">
                    Realista / Cinematográfico
                  </SelectItem>
                  <SelectItem value="3D Animation, Pixar Style, 3D Render, Unreal Engine 5, Smooth textures">
                    Animación 3D (Pixar)
                  </SelectItem>
                  <SelectItem value="Anime style, Japanese Animation, Studio Ghibli style, 2D detailed cel shading">
                    Anime / Manga
                  </SelectItem>
                  <SelectItem value="Claymation, Stop-motion, Aardman style, tactile textures, handmade look">
                    Claymation (Plastilina)
                  </SelectItem>
                  <SelectItem value="LEGO movie style, plastic brick textures, stop-motion movement">
                    Estilo LEGO
                  </SelectItem>
                  <SelectItem value="Cyberpunk aesthetic, High-tech, Holographic, Neon, Blade Runner style">
                    Cyberpunk / Futurista
                  </SelectItem>
                  <SelectItem value="Vintage VHS recording, Glitch art, 1990s home video, grainy footage">
                    VHS / Retro 90s
                  </SelectItem>
                  <SelectItem value="Film Noir, Black and White, High Contrast, 1940s cinema style">
                    Blanco y Negro (Noir)
                  </SelectItem>
                  <SelectItem value="Hand-drawn, Pencil sketch animation, Rough lines, Paper texture">
                    Dibujo a Mano / Boceto
                  </SelectItem>
                  <SelectItem value="otro">Otro</SelectItem>
                </SelectContent>
              </Select>
              {referenciaEstetica === "otro" && (
                <Input
                  value={referenciaEsteticaCustom}
                  onChange={(e) => setReferenciaEsteticaCustom(e.target.value)}
                  placeholder="Especifica la referencia estética"
                  className="mt-2 text-base"
                />
              )}
              <p className="text-sm text-gray-500 mt-1 font-medium">
                Elige una referencia visual o estética para inspirar el acabado del video
              </p>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-8">
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Configuración de Clips</h3>
              <p className="text-gray-600 text-base font-medium">
                Completa los detalles para cada clip de tu video narrativo
              </p>
            </div>

            {clips.map((clip, index) => (
              <Card key={index} className="border-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg font-bold text-gray-900">
                    <Badge variant="outline" className="text-base font-medium">
                      Clip {index + 1}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                        Personaje Principal *
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="cursor-pointer text-blue-500">
                              <Info size={16} />
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>El protagonista o figura central de este clip.</TooltipContent>
                        </Tooltip>
                      </Label>
                      <Input
                        id="personaje_principal"
                        value={clip.personaje_principal}
                        onChange={(e) => updateClip(index, "personaje_principal", e.target.value)}
                        placeholder="Ej: Un joven aventurero"
                        className="mt-2 text-base"
                        rows={3}
                        required
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                        Movimientos del Personaje
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="cursor-pointer text-blue-500">
                              <Info size={16} />
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            Acciones, gestos o desplazamientos del personaje en la escena.
                          </TooltipContent>
                        </Tooltip>
                      </Label>
                      <Input
                        value={clip.movimientos_personaje}
                        onChange={(e) => updateClip(index, "movimientos_personaje", e.target.value)}
                        placeholder="Ej: Camina lentamente, mira alrededor"
                        rows={3}
                        className="text-base"
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                        Escenario
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="cursor-pointer text-blue-500">
                              <Info size={16} />
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>Lugar o ambiente donde ocurre la acción del clip.</TooltipContent>
                        </Tooltip>
                      </Label>
                      <Input
                        value={clip.escenario}
                        onChange={(e) => updateClip(index, "escenario", e.target.value)}
                        placeholder="Ej: Bosque misterioso al atardecer"
                        rows={3}
                        className="text-base h-10"
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                        Ángulo de Cámara
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="cursor-pointer text-blue-500">
                              <Info size={16} />
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>Perspectiva o posición de la cámara para la toma.</TooltipContent>
                        </Tooltip>
                      </Label>
                      <Select
                        value={clip.angulo_camara}
                        onValueChange={(value) => {
                          updateClip(index, "angulo_camara", value)
                          if (value !== "otro") updateClipCustom(index, "angulo_camara", "")
                        }}
                      >
                        <SelectTrigger className="text-base h-10">
                          <SelectValue placeholder="Selecciona el Ángulo de la Cámara" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Wide shot, Establishing shot, Focus on scenery and environment">
                            Plano General (Paisaje)
                          </SelectItem>
                          <SelectItem value="Full body shot, Subject visible from head to toe">
                            Plano Entero (Cuerpo completo)
                          </SelectItem>
                          <SelectItem value="Medium shot, Waist-up view, Standard cinematic framing">
                            Plano Medio (Cintura arriba)
                          </SelectItem>
                          <SelectItem value="Close-up shot, Focus on face and expression, Detailed features">
                            Primer Plano (Rostro)
                          </SelectItem>
                          <SelectItem value="Macro shot, Extreme close-up, Microscopic details">
                            Macro (Detalle extremo)
                          </SelectItem>
                          <SelectItem value="Shallow depth of field, Bokeh background, Subject in sharp focus, Blurred background">
                            Fondo Borroso (Bokeh)
                          </SelectItem>
                          <SelectItem value="Deep depth of field, f/22, Everything in focus, Sharp background">
                            Todo Enfocado
                          </SelectItem>
                          <SelectItem value="Low-angle shot, Worm's-eye view, Looking up at subject">
                            Ángulo Bajo (Contrapicado)
                          </SelectItem>
                          <SelectItem value="otro">Otro</SelectItem>
                        </SelectContent>
                      </Select>
                      {clip.angulo_camara === "otro" && (
                        <Input
                          value={clipsCustom[index]?.angulo_camara || ""}
                          onChange={(e) => updateClipCustom(index, "angulo_camara", e.target.value)}
                          placeholder="Especifica el Angulo en el que se hace la toma"
                          className="mt-2 text-base"
                        />
                      )}
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                        Tipo de luz
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="cursor-pointer text-blue-500">
                              <Info size={16} />
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>Estilo de iluminación que predomina en la escena.</TooltipContent>
                        </Tooltip>
                      </Label>
                      <Select
                        value={clip.tipo_luz}
                        onValueChange={(value) => {
                          updateClip(index, "tipo_luz", value)
                          if (value !== "otro") updateClipCustom(index, "tipo_luz", "")
                        }}
                      >
                        <SelectTrigger className="text-base h-10">
                          <SelectValue placeholder="Selecciona tipo de luz" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Natural lighting, Sunny day, Bright, High-key lighting, Harsh shadows">
                            Luz Natural (Día Soleado)
                          </SelectItem>
                          <SelectItem value="Golden hour lighting, Warm tones, Sunset, Soft long shadows, Orange and Gold glow">
                            Hora Dorada (Atardecer)
                          </SelectItem>
                          <SelectItem value="Blue hour, Twilight, Cool tones, Soft ambient light">
                            Hora Azul (Amanecer/Anochecer)
                          </SelectItem>
                          <SelectItem value="Night time, Low light, Dimly lit, Moonlight, Mystery, Shadows">
                            Noche Oscura / Misteriosa
                          </SelectItem>
                          <SelectItem value="Neon lighting, Colorful artificial lights, Cyberpunk city glow, Contrast">
                            Luces de Neón (Urbano)
                          </SelectItem>
                          <SelectItem value="Studio lighting, Three-point lighting, Professional softbox, Clean look">
                            Iluminación de Estudio
                          </SelectItem>
                          <SelectItem value="Overcast day, Diffused light, Soft shadows, Melancholic mood, Grey tones">
                            Nublado / Melancólico
                          </SelectItem>
                          <SelectItem value="Firelight, Candlelight, Warm flickering light, Cozy atmosphere">
                            Fuego / Cálido
                          </SelectItem>
                          <SelectItem value="otro">Otro</SelectItem>
                        </SelectContent>
                      </Select>
                      {clip.tipo_luz === "otro" && (
                        <Input
                          value={clipsCustom[index]?.tipo_luz || ""}
                          onChange={(e) => updateClipCustom(index, "tipo_luz", e.target.value)}
                          placeholder="Especifica el tipo de luz"
                          className="mt-2 text-base"
                        />
                      )}
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                        Efectos de sonido
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="cursor-pointer text-blue-500">
                              <Info size={16} />
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            Sonidos ambientales o efectos especiales que acompañan la escena.
                          </TooltipContent>
                        </Tooltip>
                      </Label>
                      <Select
                        value={clip.efectos_sonido}
                        onValueChange={(value) => {
                          updateClip(index, "efectos_sonido", value)
                          if (value !== "otro") updateClipCustom(index, "efectos_sonido", "")
                        }}
                      >
                        <SelectTrigger className="text-base h-10">
                          <SelectValue placeholder="Selecciona efectos de sonido" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="rafaga_viento">Ráfaga de viento</SelectItem>
                          <SelectItem value="pasos_suelo_mojado">Pasos en suelo mojado</SelectItem>
                          <SelectItem value="multitud_fondo">Multitud de fondo</SelectItem>
                          <SelectItem value="musica_misteriosa">Música misteriosa</SelectItem>
                          <SelectItem value="explosion_lejana">Explosión lejana</SelectItem>
                          <SelectItem value="lluvia_suave">Lluvia suave</SelectItem>
                          <SelectItem value="sonido_naturaleza">Sonido de naturaleza (pájaros, insectos)</SelectItem>
                          <SelectItem value="ruidos_tecnologicos">Ruidos tecnológicos</SelectItem>
                          <SelectItem value="ambiente_urbano_nocturno">Ambiente urbano nocturno</SelectItem>
                          <SelectItem value="null">Sin efectos de sonido</SelectItem>
                          <SelectItem value="otro">Otro</SelectItem>
                        </SelectContent>
                      </Select>
                      {clip.efectos_sonido === "otro" && (
                        <Input
                          value={clipsCustom[index]?.efectos_sonido || ""}
                          onChange={(e) => updateClipCustom(index, "efectos_sonido", e.target.value)}
                          placeholder="Especifica los efectos de sonido"
                          className="mt-2 text-base"
                        />
                      )}
                    </div>
                  </div>
                  <div>
                    <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                      Guión del Personaje *
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="cursor-pointer text-blue-500">
                            <Info size={16} />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>El diálogo o narración del personaje en esta escena.</TooltipContent>
                      </Tooltip>
                    </Label>
                    <Textarea
                      value={clip.guion_personaje}
                      onChange={(e) => updateClip(index, "guion_personaje", e.target.value)}
                      placeholder="Ej: El personaje dice: 'Este lugar me resulta familiar...'"
                      rows={3}
                      className="text-base"
                      required
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                Incluir Audio
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-pointer text-blue-500">
                      <Info size={16} />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    Si está activado, el video tendrá narración de voz.
                  </TooltipContent>
                </Tooltip>
              </Label>

              <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-3">
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    {conAudio
                      ? "El video incluirá narración de voz."
                      : "El video no incluirá narración de audio."}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    ¿Deseas que el video incluya narración de audio?
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setConAudio((prev) => !prev)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full border transition-colors ${
                    conAudio
                      ? "bg-emerald-500 border-emerald-500"
                      : "bg-gray-300 border-gray-400"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      conAudio ? "translate-x-5" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800 font-medium">
                {conAudio
                  ? "✅ Se incluirá narración de audio para cada clip"
                  : "❌ El video será solo visual sin narración"}
              </p>
            </div>
            {conAudio && (
              <div className="space-y-2">
                <Label
                  htmlFor="idioma_voz"
                  className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
                >
                  Idioma de voz
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-pointer text-blue-500">
                        <Info size={16} />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>Selecciona el idioma en el que se generará la narración de voz.</TooltipContent>
                  </Tooltip>
                </Label>
                <Select
                  value={idiomaVoz}
                  onValueChange={(value) => {
                    setIdiomaVoz(value)
                    if (value !== "otro") setIdiomaVozCustom("")
                  }}
                >
                  <SelectTrigger className="text-base">
                    <SelectValue placeholder="Selecciona el idioma de la voz" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ingles">Inglés</SelectItem>
                    <SelectItem value="espanol_neutro">Español neutro</SelectItem>
                    <SelectItem value="espanol_latino_mx">Español latino (MX)</SelectItem>
                    <SelectItem value="frances">Francés</SelectItem>
                    <SelectItem value="japones">Japonés</SelectItem>
                    <SelectItem value="portugues">Portugués</SelectItem>
                    <SelectItem value="italiano">Italiano</SelectItem>
                    <SelectItem value="aleman">Alemán</SelectItem>
                    <SelectItem value="coreano">Coreano</SelectItem>
                    <SelectItem value="otro">Otro</SelectItem>
                  </SelectContent>
                </Select>
                {idiomaVoz === "otro" && (
                  <Input
                    value={idiomaVozCustom}
                    onChange={(e) => setIdiomaVozCustom(e.target.value)}
                    placeholder="Especifica el idioma de la voz"
                    className="mt-2 text-base"
                  />
                )}
                <p className="text-sm text-gray-500 mt-1 font-medium">
                  Selecciona el idioma de la voz para la narración
                </p>
              </div>
            )}
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                Cantidad de Clips (1)
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-pointer text-blue-500">
                      <Info size={16} />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    Ahora la generación produce 1 clip por solicitud — esta opción está bloqueada.
                  </TooltipContent>
                </Tooltip>
              </Label>

              <div className="flex items-center gap-4 mt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => updateCantidadClips(Math.max(1, cantidadClips - 1))}
                  disabled={true} // bloqueado
                  aria-disabled="true"
                  title="Cantidad bloqueada a 1"
                >
                  <Minus className="w-4 h-4" />
                </Button>

                <span className="text-2xl font-bold w-8 text-center" aria-live="polite">
                  {1}
                </span>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => updateCantidadClips(Math.min(7, cantidadClips + 1))}
                  disabled={true} // bloqueado
                  aria-disabled="true"
                  title="Cantidad bloqueada a 1"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              <p className="text-sm text-gray-500 mt-1 font-medium">
                La generación ahora crea 1 clip por solicitud — no es editable desde aquí.
              </p>
            </div>
            <div className="mt-4">
              <Label
                htmlFor="seed"
                className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
              >
                Seed (opcional)
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-pointer text-blue-500">
                      <Info size={16} />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    Ingresa un número para controlar la aleatoriedad. Si no es válido, se generará uno aleatorio al
                    crear el video.
                  </TooltipContent>
                </Tooltip>
              </Label>

              <div className="flex items-center gap-2 mt-2">
                <Input
                  id="seed"
                  inputMode="numeric"
                  pattern="\d*"
                  value={seed ?? ""}
                  onChange={(e) => {
                    const val = e.target.value
                    // permitir vacío
                    if (val === "") {
                      setSeed(null)
                      return
                    }
                    // sólo dígitos (evitar introducir signos o letras)
                    const onlyDigits = /^\d+$/.test(val)
                    if (!onlyDigits) return
                    // parsear a número (puede superar el límite momentáneamente; validación final se hace al enviar)
                    const num = Number(val)
                    // opcional: evitar valores negativos (no aplicaría por regex)
                    setSeed(Number.isFinite(num) ? num : null)
                  }}
                  placeholder="Ej: 123456789"
                  className="text-base"
                />

                <Button
                  size="sm"
                  type="button"
                  variant="outline"
                  onClick={() => {
                    // Genera una seed aleatoria (misma lógica de fallback que propones)
                    const random = Math.floor(Math.random() * 1_000_000_000)
                    setSeed(random)
                  }}
                >
                  Generar aleatoriamente
                </Button>
              </div>

              <p className="text-sm text-gray-500 mt-1 font-medium">
                Opcional. Si no ingresas una seed válida, se usará una aleatoria. Rango válido: 0 - 2147483647
              </p>
            </div>
          </div>
        )

      default:
        return null
    }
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
            Crear Video con Guión Narrativo
          </h1>
          <p className="text-muted-foreground text-base font-medium">
            Crea videos con narrativas estructuradas y personajes definidos
          </p>
        </div>

        {renderProgressStepper()}

        {/* Banner de estado de carga */}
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
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        )}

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
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
              }
            `}</style>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-xl font-bold text-gray-900 dark:text-white">
              {steps[currentStep - 1].title}
            </CardTitle>
            <p className="text-muted-foreground text-base font-medium">{steps[currentStep - 1].description}</p>
          </CardHeader>
          <CardContent>{renderStepContent()}</CardContent>
        </Card>

        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="text-base font-medium bg-transparent"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Anterior
          </Button>

          {currentStep < 4 ? (
            <Button onClick={nextStep} disabled={!validateStep(currentStep)} className="text-base font-medium">
              Siguiente
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={isLoading || !validateStep(4)} className="text-base font-medium">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Procesando tu solicitud...
                </>
              ) : (
                "Crear Video"
              )}
            </Button>
          )}
        </div>

        <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Revisar prompts generados</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 max-h-[60vh] overflow-auto">
              {editedReviewItems?.map((item, idx) => (
                <div key={idx} className="border rounded-md p-3">
                  <div className="flex items-center justify-between mb-3">
                    <div className="text-sm text-gray-500">Clip #{item.clip_index ?? idx + 1}</div>

                    {/* Control de Audio */}
                    <div className="flex items-center gap-2">
                      <Label htmlFor={`audio-${item.clip_index ?? idx}`} className="text-sm font-medium">
                        Audio
                      </Label>
                      <Switch
                        id={`audio-${item.clip_index ?? idx}`}
                        checked={Boolean(item?.fal_body?.generate_audio)}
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

                  {/* Configuración de Audio Visual */}
                  <div className="mb-3 p-2 bg-gray-50 dark:bg-gray-800 rounded-md text-xs">
                    <div className="font-semibold mb-1">Configuración FAL:</div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>Ratio: {item.fal_body?.aspect_ratio || "9:16"}</div>
                      <div>Duración: {item.fal_body?.duration || "8s"}</div>
                      <div>Resolución: {item.fal_body?.resolution || "1080p"}</div>
                    </div>
                  </div>

                  {/* Prompt completo */}
                  {item.prompt && (
                    <div className="mt-2">
                      <div className="font-semibold mb-2">Prompt (editable)</div>
                      <Textarea
                        rows={6}
                        value={item.prompt || ""}
                        onChange={(e) => {
                          const value = e.target.value
                          setEditedReviewItems((prev) => {
                            if (!prev) return prev
                            const next = [...prev]
                            const current = { ...(next[idx] || {}) }
                            current.prompt = value
                            next[idx] = current
                            return next
                          })
                        }}
                      />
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

                    const resp = await fetch("/api/n8n/submit-review", {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                        ...((await supabase.auth.getSession()).data.session?.access_token
                          ? { Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}` }
                          : {}),
                      },
                      body: JSON.stringify({
                        video_id: pendingVideoId,
                        user_id: user?.id ?? null,
                        title,
                        items: editedReviewItems,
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
    </TooltipProvider>
  )
}
