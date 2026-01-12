"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { useUserStore } from "@/lib/store/user-store"
import { CheckCircle, ChevronLeft, ChevronRight, Info, Loader2 } from "lucide-react"
import { supabase } from "@/lib/supabase/client"
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"

interface FormData {
  titulo: string
  contexto_entorno: string
  cantidad_clips: string
  cantidad_clips_custom: string
  incluir_dialogos: boolean
  duracion_total: string
  estilo_visual: string
  estilo_visual_custom: string
  iluminacion: string
  iluminacion_custom: string
  tipo_de_toma: string
  tipo_de_toma_custom: string
  efectos_sonido: string
  efectos_sonido_custom: string
  seed: number | null
  personaje_principal: string
  movimientos_personaje: string
  movimiento_de_camara: string
  movimiento_de_camara_custom: string
}

const STEPS = [
  {
    id: 1,
    title: "Información Básica",
    description: "Datos principales del video",
  },
  {
    id: 2,
    title: "Hook y Estructura",
    description: "Narrativa y organización",
  },
  {
    id: 3,
    title: "Estilo Visual",
    description: "Apariencia y colores",
  },
  {
    id: 4,
    title: "Duración",
    description: "Información de duración",
  },
]

const EMOCIONES = [
  "épico/triunfal",
  "tensión/suspenso",
  "inspirador/calma",
  "alegre/energético",
  "melancólico/nostálgico",
  "intenso/dramático",
  "sereno/minimalista",
  "euforia/festivo",
  "otro",
]

const TIPOS_LUZ = [
  "luz natural suave (difusa)",
  "luz natural dura (mediodía)",
  "golden hour (atardecer)",
  "azul nocturna (cian/azul)",
  "contraluz/silueta",
  "luz cenital (spot duro)",
  "neón/colores vibrantes",
  "volumétrica (haz de luz)",
  "high key (brillante)",
  "low key (sombras marcadas)",
  "rim light (recorte)",
  "otro",
]

const MOVIMIENTOS_CAMARA = [
  "paneo lento (pan)",
  "travelling adelante (push-in)",
  "travelling atrás (pull-back)",
  "slider lateral",
  "tilt up/down",
  "gimbal orbital (órbita 360º)",
  "handheld sutil",
  "crane/jib (subida/bajada)",
  "dron (rise/descenso)",
  "dolly zoom",
  "otro",
]

export default function QuizPage() {
  const router = useRouter()
  const { user } = useUserStore()
  const { isAuthenticated } = useUserStore()
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Estados para Human-in-the-Loop
  const [reviewOpen, setReviewOpen] = useState(false)
  const [reviewItems, setReviewItems] = useState<any[] | null>(null)
  const [editedReviewItems, setEditedReviewItems] = useState<any[] | null>(null)
  const [pendingVideoId, setPendingVideoId] = useState<string | null>(null)
  const [reviewSubmitting, setReviewSubmitting] = useState(false)
  const [productionLoading, setProductionLoading] = useState(false)

  const [formData, setFormData] = useState<FormData>({
    titulo: "",
    contexto_entorno: "",
    cantidad_clips: "",
    cantidad_clips_custom: "",
    incluir_dialogos: false,
    duracion_total: "",
    estilo_visual: "",
    estilo_visual_custom: "",
    iluminacion: "",
    iluminacion_custom: "",
    tipo_de_toma: "",
    tipo_de_toma_custom: "",
    efectos_sonido: "",
    efectos_sonido_custom: "",
    seed: null,
    personaje_principal: "",
    movimientos_personaje: "",
    movimiento_de_camara: "",
    movimiento_de_camara_custom: "",
  })

  // Calculate duration based on clips
  const calculateDuration = (clips: string) => {
    if (!clips || clips === "otro") return ""
    const clipCount = Number.parseInt(clips)
    if (isNaN(clipCount)) return ""
    const totalSeconds = clipCount * 8
    if (totalSeconds < 60) {
      return `${totalSeconds} segundos`
    } else {
      const minutes = Math.floor(totalSeconds / 60)
      const seconds = totalSeconds % 60
      return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes} minutos`
    }
  }

  // Auto-calculate duration when clips change
  useEffect(() => {
    if (formData.cantidad_clips && formData.cantidad_clips !== "otro") {
      const calculatedDuration = calculateDuration(formData.cantidad_clips)
      updateFormData("duracion_total", calculatedDuration)
    }
  }, [formData.cantidad_clips])

  // Redirigir si no está autenticado
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth")
    }
  }, [isAuthenticated, router])

  useEffect(() => {
    updateFormData("cantidad_clips", "1")
    updateFormData("cantidad_clips_custom", "")
  }, [])

  useEffect(() => {
    async function logToken() {
      const session = await supabase.auth.getSession()
      const token = session?.data?.session?.access_token
      console.log("[DEBUG] Token JWT al entrar a /quiz:", token)
    }
    logToken()
  }, [])

  const updateFormData = (field: keyof FormData, value: string | boolean | number | null) => {
    setFormData((prev) => ({ ...prev, [field]: value as any }))
  }

  const handleSelectChange = (field: string, value: string) => {
    updateFormData(field as keyof FormData, value)
    // Limpiar el campo custom si se selecciona una opción predefinida
    if (value !== "otro") {
      const customField = `${field}_custom` as keyof FormData
      updateFormData(customField, "")
    }
  }

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!(
          formData.titulo &&
          formData.contexto_entorno &&
          formData.personaje_principal &&
          formData.movimientos_personaje
        )
      case 2:
        return !!(
          (formData.cantidad_clips || formData.cantidad_clips_custom) &&
          formData.seed &&
          (!formData.incluir_dialogos || formData.efectos_sonido || formData.efectos_sonido_custom)
        )
      case 3:
        return !!(
          (formData.estilo_visual || formData.estilo_visual_custom) &&
          (formData.iluminacion || formData.iluminacion_custom) &&
          (formData.tipo_de_toma || formData.tipo_de_toma_custom) &&
          (formData.movimiento_de_camara || formData.movimiento_de_camara_custom)
        )
      case 4:
        return true
      default:
        return false
    }
  }

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, STEPS.length))
    } else {
      toast.error("Por favor completa todos los campos requeridos")
    }
  }

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1))
  }

  const handleSubmit = async () => {
    if (!user) {
      toast.error("Debes iniciar sesión para crear un video")
      router.push("/auth")
      return
    }

    if (!validateStep(currentStep)) {
      toast.error("Por favor completa todos los campos requeridos")
      return
    }

    setIsSubmitting(true)

    try {
      const session = await supabase.auth.getSession()
      const token = session?.data?.session?.access_token

      // Preparar los datos del formulario
      const submitData = { ...formData }

      // Si no se incluye sonido, establecer efectos_sonido como "null"
      if (!submitData.incluir_dialogos) {
        submitData.efectos_sonido = "null"
      }

      // --- Calcular finalSeed según tu lógica y guardarlo en submitData ---
      const finalSeed =
        Number.isInteger(submitData.seed as number) &&
        submitData.seed !== null &&
        (submitData.seed as number) >= 0 &&
        (submitData.seed as number) <= 2147483647
          ? (submitData.seed as number)
          : Math.floor(Math.random() * 1_000_000_000)

      submitData.seed = finalSeed

      // Crear el video
      const response = await fetch("/api/create-general-video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: submitData.titulo,
          options: submitData,
        }),
      })

      const data = await response.json()
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Error al crear el video")
      }

      // Si viene respuesta de revisión (human-in-the-loop), mostrar popup
      if (data.reviewItems) {
        console.log("[QUIZ] reviewItems recibidos:", data.reviewItems)
        console.log("[QUIZ] Tipo de reviewItems:", typeof data.reviewItems)
        console.log("[QUIZ] Es array:", Array.isArray(data.reviewItems))
        console.log("[QUIZ] Longitud si es array:", Array.isArray(data.reviewItems) ? data.reviewItems.length : "N/A")

        const itemsArray = Array.isArray(data.reviewItems) ? data.reviewItems : [data.reviewItems]
        console.log("[QUIZ] itemsArray final:", itemsArray)
        console.log("[QUIZ] Longitud de itemsArray:", itemsArray.length)
        console.log(
          "[QUIZ] Todos los clip_index:",
          itemsArray.map((item) => item.clip_index),
        )

        setReviewItems(itemsArray)
        setEditedReviewItems(JSON.parse(JSON.stringify(itemsArray)))
        if (data.videoId) setPendingVideoId(data.videoId)

        // Quitar la pantalla de carga antes de mostrar el popup
        setIsSubmitting(false)
        setReviewOpen(true)
        return // esperar confirmación del usuario
      }

      toast.success("Video creado exitosamente")
      router.push("/dashboard-client")
    } catch (error) {
      console.error("Error al crear el video:", error)
      toast.error("Error al crear el video. Por favor intenta de nuevo.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label
                htmlFor="titulo"
                className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
              >
                Título del Video *
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-pointer text-blue-500">
                      <Info size={16} />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>Escribe un título claro y atractivo para tu video.</TooltipContent>
                </Tooltip>
              </Label>
              <Input
                id="titulo"
                value={formData.titulo}
                onChange={(e) => updateFormData("titulo", e.target.value)}
                placeholder="Ej: 5 trucos para ser más productivo"
                className="text-base"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="contexto_entorno"
                className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
              >
                Contexto Entorno *
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-pointer text-blue-500">
                      <Info size={16} />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>Responde a la pregunta "¿Dónde está el sujeto?". Define si la escena ocurre en interiores o exteriores y proporciona detalles del lugar (una calle de la ciudad, un bosque, una oficina, un festival de música, etc.)</TooltipContent>
                </Tooltip>
              </Label>
              <Textarea
                id="contexto_entorno"
                value={formData.contexto_entorno}
                onChange={(e) => updateFormData("contexto_entorno", e.target.value)}
                placeholder="Describe el contexto y entorno del video"
                rows={3}
                className="text-base"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="personaje_principal"
                className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
              >
                Sujeto Detalle *
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-pointer text-blue-500">
                      <Info size={16} />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>Se refiere a la entidad principal que aparece en el video, ya sea una persona, un animal, un objeto inanimado o un paisaje.</TooltipContent>
                </Tooltip>
              </Label>
              <Input
                id="personaje_principal"
                value={formData.personaje_principal}
                onChange={(e) => updateFormData("personaje_principal", e.target.value)}
                placeholder="Describe el personaje principal del video"
                rows={3}
                className="text-base"
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="movimientos_personaje"
                className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
              >
                Accion Concreta *
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-pointer text-blue-500">
                      <Info size={16} />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>Especifica el movimiento o actividad física, como caminar, saltar, girar la cabeza, reír o contestar un teléfono.</TooltipContent>
                </Tooltip>
              </Label>
              <Textarea
                id="movimientos_personaje"
                value={formData.movimientos_personaje}
                onChange={(e) => updateFormData("movimientos_personaje", e.target.value)}
                placeholder="Describe los movientos o acciones que realiza el personaje principal del video"
                rows={3}
                className="text-base"
              />
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label
                htmlFor="cantidad_clips"
                className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
              >
                Cantidad de Clips *
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-pointer text-blue-500">
                      <Info size={16} />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    La generación ahora produce 1 clip por solicitud — esta opción está bloqueada.
                  </TooltipContent>
                </Tooltip>
              </Label>

              <div className="relative">
                <Input
                  id="cantidad_clips"
                  value={"1 clip"}
                  disabled
                  className="text-base bg-blue-50 border-blue-200 text-blue-800 font-medium"
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <span className="text-blue-600 text-sm">🔒</span>
                </div>
              </div>

              <p className="text-sm text-gray-500 mt-1 font-medium">
                La generación ahora crea 1 clip por solicitud — no es editable desde aquí.
              </p>
            </div>

            <div className="space-y-2">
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

              <div className="flex items-center gap-2">
                <Input
                  id="seed"
                  inputMode="numeric"
                  pattern="\d*"
                  value={formData.seed ?? ""}
                  onChange={(e) => {
                    const val = e.target.value
                    if (val === "") {
                      updateFormData("seed", null)
                      return
                    }
                    const onlyDigits = /^\d+$/.test(val)
                    if (!onlyDigits) return
                    const num = Number(val)
                    updateFormData("seed", Number.isFinite(num) ? num : null)
                  }}
                  placeholder="Ej: 123456789"
                  className="text-base"
                />

                <Button
                  size="sm"
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const random = Math.floor(Math.random() * 1_000_000_000)
                    updateFormData("seed", random)
                  }}
                >
                  Generar aleatoriamente
                </Button>
              </div>

              <p className="text-sm text-gray-500 mt-1 font-medium">
                Opcional. Si no ingresas una seed válida, se usará una aleatoria. Rango válido: 0 - 2147483647
              </p>
            </div>
            
            <div className="space-y-2">
              <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                Incluir Sonido
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-pointer text-blue-500">
                      <Info size={16} />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    ¿Quieres que el video incluya sonido, música o efectos de audio?
                  </TooltipContent>
                </Tooltip>
              </Label>

              <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-3">
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    {formData.incluir_dialogos
                      ? "El video incluirá sonido, música o efectos de audio."
                      : "El video no incluirá sonido adicional."}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Controla si quieres que el video tenga sonido, música o efectos de audio.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    updateFormData("incluir_dialogos", !formData.incluir_dialogos)
                  }
                  className={`relative inline-flex h-6 w-11 items-center rounded-full border transition-colors ${
                    formData.incluir_dialogos
                      ? "bg-emerald-500 border-emerald-500"
                      : "bg-gray-300 border-gray-400"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                      formData.incluir_dialogos ? "translate-x-5" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>
            </div>
            {formData.incluir_dialogos && (
              <div className="space-y-2">
                <Label
                  htmlFor="efectos_sonido"
                  className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
                >
                  Efectos de Sonido *
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-pointer text-blue-500">
                        <Info size={16} />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>Sonidos o música de fondo que acompañarán el video.</TooltipContent>
                  </Tooltip>
                </Label>
                <Select
                  value={formData.efectos_sonido}
                  onValueChange={(value) => handleSelectChange("efectos_sonido", value)}
                >
                  <SelectTrigger className="text-base">
                    <SelectValue placeholder="Selecciona los efectos de sonido" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="null">Sin efectos de sonido</SelectItem>
                    <SelectItem value="lluvia_suave">Lluvia suave</SelectItem>
                    <SelectItem value="viento_entre_arboles">Viento entre árboles</SelectItem>
                    <SelectItem value="ruido_urbano">Ruido urbano / tráfico</SelectItem>
                    <SelectItem value="sonidos_de_pasos">Sonidos de pasos</SelectItem>
                    <SelectItem value="silencio_con_eco">Silencio con eco</SelectItem>
                    <SelectItem value="musica_epica_suave">Música épica suave</SelectItem>
                    <SelectItem value="sonido_glitch">Sonido Glitch / digital</SelectItem>
                    <SelectItem value="narrador_voz_en_off">Narrador voz en off</SelectItem>
                    <SelectItem value="ruido_de_naturaleza">Ruido de naturaleza (aves, aguas)</SelectItem>
                    <SelectItem value="viento_fuerte">Viento fuerte</SelectItem>
                    <SelectItem value="musica_ambiental">Música ambiental</SelectItem>
                    <SelectItem value="efectos_glitch_digitales">Efectos glitch digitales</SelectItem>
                    <SelectItem value="otro">Otro</SelectItem>
                  </SelectContent>
                </Select>
                {formData.efectos_sonido === "otro" && (
                  <Input
                    value={formData.efectos_sonido_custom}
                    onChange={(e) => updateFormData("efectos_sonido_custom", e.target.value)}
                    placeholder="Especifica los efectos de sonido"
                    className="mt-2 text-base"
                  />
                )}
              </div>
            )}
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label
                htmlFor="estilo_visual"
                className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
              >
                Referencia Estetica *
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-pointer text-blue-500">
                      <Info size={16} />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    Apariencia visual general del video: colores, filtros, tipo de imagen.
                  </TooltipContent>
                </Tooltip>
              </Label>
              <Select
                value={formData.estilo_visual}
                onValueChange={(value) => handleSelectChange("estilo_visual", value)}
              >
                <SelectTrigger className="text-base">
                  <SelectValue placeholder="Selecciona el estilo visual" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="estilo_documental">Realista / Cinematográfico</SelectItem>
                  <SelectItem value="estetica_tiktok">Animación 3D (Pixar)</SelectItem>
                  <SelectItem value="estilo_vintage">Anime / Manga</SelectItem>
                  <SelectItem value="blanco_y_negro_contrastado">Claymation (Plastilina)</SelectItem>
                  <SelectItem value="cinematografico">Estilo LEGO</SelectItem>
                  <SelectItem value="high_fashion">Cyberpunk / Futurista</SelectItem>
                  <SelectItem value="video_musical">VHS / Retro 90s</SelectItem>
                  <SelectItem value="comic_animado">Blanco y Negro (Noir)</SelectItem>
                  <SelectItem value="estilo_retro_ochentas_noventas">Dibujo a Mano / Boceto</SelectItem>
                  <SelectItem value="otro">Otro</SelectItem>
                </SelectContent>
              </Select>
              {formData.estilo_visual === "otro" && (
                <Input
                  value={formData.estilo_visual_custom}
                  onChange={(e) => updateFormData("estilo_visual_custom", e.target.value)}
                  placeholder="Especifica el estilo visual"
                  className="mt-2 text-base"
                />
              )}
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="iluminacion"
                className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
              >
                Iluminación *
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="cursor-pointer text-blue-500">
                      <Info size={16} />
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>
                    Son los elementos atmosféricos que evocan emociones o sensaciones térmicas y visuales.
                  </TooltipContent>
                </Tooltip>
              </Label>
              <Select
                value={formData.iluminacion}
                onValueChange={(value) => handleSelectChange("iluminacion", value)}
              >
                <SelectTrigger className="text-base">
                  <SelectValue placeholder="Selecciona la iluminación" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="luz_natural_dia_soleado">Luz Natural (Día Soleado)</SelectItem>
                  <SelectItem value="hora_dorada_atardecer">Hora Dorada (Atardecer)</SelectItem>
                  <SelectItem value="hora_azul_amanecer_anochecer">Hora Azul (Amanecer/Anochecer)</SelectItem>
                  <SelectItem value="noche_oscura_misteriosa">Noche Oscura /misteriosa</SelectItem>
                  <SelectItem value="luces_neon_urbano">Luces de Neón (Urbano)</SelectItem>
                  <SelectItem value="iluminacion_estudio">Iluminación de Estudio</SelectItem>
                  <SelectItem value="nublado_melancolico">Nublado / Melancólico</SelectItem>
                  <SelectItem value="fuego_calido">Fuego / Calido</SelectItem>
                  <SelectItem value="otro">Otro</SelectItem>
                </SelectContent>
              </Select>
              {formData.iluminacion === "otro" && (
                <Input
                  value={formData.iluminacion_custom}
                  onChange={(e) => updateFormData("iluminacion_custom", e.target.value)}
                  placeholder="Especifica la iluminación"
                  className="mt-2 text-base"
                />
              )}
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <Label
                  htmlFor="tipo_de_toma"
                  className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
                >
                  Tipo de Toma *
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-pointer text-blue-500">
                        <Info size={16} />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      Dicta qué tan cerca o lejos está el sujeto y cómo se distribuyen los elementos en la pantalla.
                    </TooltipContent>
                  </Tooltip>
                </Label>
                <Select
                  value={formData.tipo_de_toma}
                  onValueChange={(value) => handleSelectChange("tipo_de_toma", value)}
                >
                  <SelectTrigger className="text-base">
                    <SelectValue placeholder="Selecciona el tipo de toma" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="primer_plano_close_up">Primer plano (close-up)</SelectItem>
                    <SelectItem value="gran_angular">Gran angular</SelectItem>
                    <SelectItem value="over_the_shoulder">Over-the-shoulder (tras el hombro)</SelectItem>
                    <SelectItem value="cenital_desde_arriba">Cenital (desde arriba)</SelectItem>
                    <SelectItem value="drpm_descendente">Drpm descendente (aéreo hacia abajo)</SelectItem>
                    <SelectItem value="contrapicado">Contrapicado (desde abajo)</SelectItem>
                    <SelectItem value="plano_secuencia_fluido">Plano secuencia (fluido)</SelectItem>
                    <SelectItem value="plano_detalle_objeto_o_accion">Plano detalle (detalle de objeto/acción)</SelectItem>
                    <SelectItem value="camara_en_mano">Cámara en mano (handheld)</SelectItem>
                    <SelectItem value="point_of_view_del_personaje">POV del personaje</SelectItem>
                    <SelectItem value="plano_holandes">Plano holandés (ángulo inclinado)</SelectItem>
                    <SelectItem value="camara_fija_con_fondo_de_movimiento">Cámara fija con fondo de movimiento</SelectItem>
                    <SelectItem value="camara_giratoria_360">Cámara giratoria 360°</SelectItem>
                    <SelectItem value="zoom_dramatico_in_out">Zoom dramático in/out</SelectItem>
                    <SelectItem value="camara_flotante_lenta">Cámara flotante lenta</SelectItem>
                    <SelectItem value="otro">Otro</SelectItem>
                  </SelectContent>
                </Select>
                {formData.tipo_de_toma === "otro" && (
                  <Input
                    value={formData.tipo_de_toma_custom}
                    onChange={(e) => updateFormData("tipo_de_toma_custom", e.target.value)}
                    placeholder="Especifica el tipo de toma"
                    className="mt-2 text-base"
                  />
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <Label
                  htmlFor="movimiento_de_camara"
                  className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1"
                >
                  Movimiento de Cámara *
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="cursor-pointer text-blue-500">
                        <Info size={16} />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      Define cómo se mueve la cámara virtual del video. Afecta el ritmo, realismo y estilo
                      cinematográfico.
                    </TooltipContent>
                  </Tooltip>
                </Label>
                <Select
                  value={formData.movimiento_de_camara}
                  onValueChange={(value) => handleSelectChange("movimiento_de_camara", value)}
                >
                  <SelectTrigger className="text-base">
                    <SelectValue placeholder="Selecciona el movimiento de cámara" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="paneo_lento">Cámara Fija</SelectItem>
                    <SelectItem value="travelling_adelante">Zoom Lento</SelectItem>
                    <SelectItem value="travelling_atras">Zoom Rápido</SelectItem>
                    <SelectItem value="slider_lateral">Paneo Horizontal  (Izq/Der)</SelectItem>
                    <SelectItem value="tilt_up_down">Seguimiento (Trackiing)</SelectItem>
                    <SelectItem value="gimbal_orbital">Vista de Dron / Aérea</SelectItem>
                    <SelectItem value="handheld_sutil">Cámara en Mano (Estilo Selfie)</SelectItem>
                    <SelectItem value="crane_jib">Orbital (Giro 360)</SelectItem>
                    <SelectItem value="dron_ascenso_descenso">Ángulo Holandés (Inclinado)</SelectItem>
                    <SelectItem value="otro">Otro</SelectItem>
                  </SelectContent>
                </Select>
                {formData.movimiento_de_camara === "otro" && (
                  <Input
                    value={formData.movimiento_de_camara_custom}
                    onChange={(e) => updateFormData("movimiento_de_camara_custom", e.target.value)}
                    placeholder="Especifica el movimiento de cámara"
                    className="mt-2 text-base"
                  />
                )}
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="duracion_total" className="text-base font-semibold text-gray-900 dark:text-white">
                Duración Total (calculada automáticamente)
              </Label>
              <div className="relative">
                <Input
                  id="duracion_total"
                  value={formData.duracion_total}
                  disabled
                  className="text-base bg-blue-50 border-blue-200 text-blue-800 font-medium pr-12"
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <span className="text-blue-600 text-sm">⏱️</span>
                </div>
              </div>
              <p className="text-sm text-gray-500">Cada clip tiene una duración de 8 segundos</p>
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
          <Button variant="ghost" onClick={() => router.back()} className="mr-4">
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Crear Video General
          </h1>
          <p className="text-muted-foreground text-base">Completa la información para generar tu video viral</p>
        </div>

        {/* Progress Stepper */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                      currentStep > step.id
                        ? "bg-green-500 border-green-500 text-white"
                        : currentStep === step.id
                          ? "bg-blue-500 border-blue-500 text-white"
                          : "bg-background border-muted-foreground text-muted-foreground"
                    }`}
                  >
                    {currentStep > step.id ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <span className="text-sm font-medium">{step.id}</span>
                    )}
                  </div>
                  <div className="mt-2 text-center">
                    <div className="text-sm font-medium dark:text-white">{step.title}</div>
                    <div className="text-xs text-muted-foreground">{step.description}</div>
                  </div>
                </div>
                {index < STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-4 transition-colors ${
                      currentStep > step.id ? "bg-green-500" : "bg-muted"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Banner de estado de carga */}
        {isSubmitting && (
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
              Espera 1 - 2 minutos y se mostrarán los prompts para la creación del video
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
              Espera 15 minutos para que se realize el video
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
              {STEPS[currentStep - 1].title}
            </CardTitle>
            <CardDescription className="text-base text-muted-foreground">
              {STEPS[currentStep - 1].description}
            </CardDescription>
          </CardHeader>
          <CardContent>{renderStepContent()}</CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="text-base bg-transparent"
          >
            <ChevronLeft className="mr-2 h-4 w-4" />
            Anterior
          </Button>

          {currentStep < STEPS.length ? (
            <Button onClick={nextStep} disabled={!validateStep(currentStep)} className="text-base">
              Siguiente
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={isSubmitting || !validateStep(currentStep)} className="text-base">
              {isSubmitting ? (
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

        {/* Human-in-the-Loop Dialog */}
        <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>Revisar y editar prompts generados</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 max-h-[60vh] overflow-auto">
              {editedReviewItems
                ?.sort((a, b) => (a.clip_index || 0) - (b.clip_index || 0))
                ?.map((item, idx) => (
                  <div key={`clip-${item.clip_index || idx}`} className="border rounded-md p-3">
                    <div className="flex items-center justify-between mb-3">
                      <div className="text-sm text-gray-500">Clip #{item.clip_index || idx + 1}</div>

                      {/* Control de Audio */}
                      <div className="flex items-center gap-2">
                        <Label htmlFor={`audio-${item.clip_index || idx}`} className="text-sm font-medium">
                          Audio
                        </Label>
                        <Switch
                          id={`audio-${item.clip_index || idx}`}
                          checked={item.fal_body?.generate_audio ?? true}
                          onCheckedChange={(checked) => {
                            setEditedReviewItems((prev) => {
                              if (!prev) return prev
                              const next = [...prev]
                              const actualIndex = next.findIndex((it) => it.clip_index === item.clip_index)
                              if (actualIndex !== -1) {
                                const current = { ...next[actualIndex] }
                                if (!current.fal_body) current.fal_body = {}
                                current.fal_body = { ...current.fal_body, generate_audio: checked }
                                next[actualIndex] = current
                              }
                              return next
                            })
                          }}
                        />
                        <span className="text-xs text-gray-400">
                          {(item.fal_body?.generate_audio ?? true) ? "ON" : "OFF"}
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
                          <span className="font-semibold">Motion:</span> {item.motion}
                        </div>
                      )}
                    </div>

                    {/* Configuración de Audio Visual */}
                    <div className="mb-3 p-2 bg-gray-50 rounded-md text-xs">
                      <div className="font-semibold mb-1">Configuración FAL:</div>
                      <div className="grid grid-cols-3 gap-2">
                        <div>Ratio: {item.fal_body?.aspect_ratio || "9:16"}</div>
                        <div>Duración: {item.fal_body?.duration || "8s"}</div>
                        <div>Resolución: {item.fal_body?.resolution || "720p"}</div>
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
                              const actualIndex = next.findIndex((it) => it.clip_index === item.clip_index)
                              if (actualIndex !== -1) {
                                const current = { ...next[actualIndex] }
                                current.prompt = value
                                // También actualizar el prompt dentro de fal_body
                                if (current.fal_body) {
                                  current.fal_body = { ...current.fal_body, prompt: value }
                                }
                                next[actualIndex] = current
                              }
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
              <div className="flex items-center justify-between w-full">
                <div className="text-sm text-gray-500">
                  {editedReviewItems?.filter((item) => item.fal_body?.generate_audio).length || 0} clips con audio
                  activado
                </div>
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

                      const resp = await fetch("/api/n8n/submit-review-general", {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                          ...((await supabase.auth.getSession()).data.session?.access_token
                            ? {
                                Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
                              }
                            : {}),
                        },
                        body: JSON.stringify({
                          video_id: pendingVideoId,
                          user_id: user?.id ?? null,
                          title: formData.titulo,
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
              </div>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </TooltipProvider>
  )
}
