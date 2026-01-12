"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface FormData {
  tema_video: string
  tipo_hook: string
  tono_deseado: string
  audiencia_objetivo: string
  formato_narrativo: string
  ubicacion_general: string
  estilo_visual: string
  paleta_color: string
  angulos_camara: string
  efectos_sonido: string
}

const ViralVideoGenerator = () => {
  const [formData, setFormData] = useState<FormData>({
    tema_video: "",
    tipo_hook: "",
    tono_deseado: "",
    audiencia_objetivo: "",
    formato_narrativo: "",
    ubicacion_general: "",
    estilo_visual: "",
    paleta_color: "",
    angulos_camara: "",
    efectos_sonido: "",
  })

  // Estado para manejar campos personalizados
  const [customFields, setCustomFields] = useState<Record<string, string>>({})

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Formulario enviado:", { ...formData, ...customFields })
  }

  const handleSelectChange = (field: keyof FormData, value: string) => {
    if (value === "otro") {
      setFormData((prev) => ({ ...prev, [field]: "" }))
      // No es necesario limpiar customFields aquí, se manejará en el input
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }))
      setCustomFields((prev) => {
        const newFields = { ...prev }
        delete newFields[field]
        return newFields
      })
    }
  }

  const handleCustomFieldChange = (field: keyof FormData, value: string) => {
    setCustomFields((prev) => ({ ...prev, [field]: value }))
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const isOtroSelected = (field: keyof FormData) => {
    // La condición para mostrar el input es que no haya un valor predefinido seleccionado
    // y que el valor en formData sea el custom, o que se haya seleccionado "otro" y aún no se haya escrito nada.
    return !Object.values(options[field])
      .flat()
      .some((opt) => typeof opt === "object" && opt.value === formData[field])
  }

  const options = {
    tipo_hook: [
      { value: "errores_comunes", label: "Los 3 errores más comunes sobre..." },
      { value: "nadie_te_dice", label: "Esto es lo que nadie te dice de..." },
      { value: "hack_viral", label: "Hack/Tip que cambiará tu vida" },
      { value: "storytime", label: "Storytime: La vez que..." },
      { value: "pov", label: "POV: Eres..." },
      { value: "respuesta_comentario", label: "Respondiendo a un comentario/pregunta" },
      { value: "mito_realidad", label: "Mito vs. Realidad" },
      { value: "unboxing", label: "Unboxing / Primera Impresión" },
    ],
    tono_deseado: [
      { value: "humoristico", label: "Humorístico / Sarcástico" },
      { value: "informativo", label: "Informativo / Educativo" },
      { value: "motivacional", label: "Motivacional / Inspirador" },
      { value: "controversial", label: "Controversial / Polémico" },
      { value: "nostalgico", label: "Nostálgico / Emotivo" },
      { value: "autentico", label: "Auténtico / Genuino" },
      { value: "urgente", label: "Urgente / Alerta" },
      { value: "satisfactorio", label: "Satisfactorio / ASMR" },
    ],
    audiencia_objetivo: [
      { value: "gen_z", label: "Generación Z (13-24)" },
      { value: "millennials", label: "Millennials (25-40)" },
      { value: "gamers", label: "Gamers" },
      { value: "foodies", label: "Foodies" },
      { value: "fashionistas", label: "Fashionistas" },
      { value: "emprendedores_digitales", label: "Emprendedores Digitales" },
      { value: "fitness", label: "Entusiastas del Fitness" },
      { value: "viajeros", label: "Viajeros" },
    ],
    formato_narrativo: [
      { value: "tutorial_rapido", label: "Tutorial rápido (menos de 60s)" },
      { value: "storytelling_twist", label: "Storytelling con giro inesperado" },
      { value: "lista_rapida", label: "Lista rápida (Top 3/5)" },
      { value: "duo_colab", label: "Dúo / Colaboración" },
      { value: "bts", label: "Detrás de cámaras (BTS)" },
      { value: "reto_trend", label: "Reto / Trend" },
      { value: "qa", label: "Preguntas y Respuestas (Q&A)" },
      { value: "reaccion", label: "Reacción a video/noticia" },
    ],
    ubicacion_general: [
      { value: "set_casero", label: "Set de grabación casero" },
      { value: "calle_urbano", label: "En la calle / Urbano" },
      { value: "naturaleza_paisaje", label: "Naturaleza / Paisaje" },
      { value: "espacio_trabajo", label: "Espacio de trabajo / Oficina" },
      { value: "cocina_restaurante", label: "Cocina / Restaurante" },
      { value: "gimnasio", label: "Gimnasio / Espacio deportivo" },
      { value: "coche_transporte", label: "Coche / Transporte" },
      { value: "fondo_virtual", label: "Fondo virtual / Chroma key" },
    ],
    estilo_visual: [
      { value: "ugc", label: "UGC (Contenido generado por usuario)" },
      { value: "cinematico_pro", label: "Cinematográfico / Profesional" },
      { value: "lo_fi_retro", label: 'Estilo "Lo-fi" / Retro' },
      { value: "edicion_rapida", label: "Dinámico / Edición rápida" },
      { value: "minimalista_limpio", label: "Minimalista / Limpio" },
      { value: "aesthetic_cuidado", label: "Aesthetic / Cuidado" },
      { value: "documental", label: "Documental / Entrevista" },
      { value: "animacion", label: "Animación / Motion Graphics" },
    ],
    paleta_color: [
      { value: "colores_tendencia", label: "Colores tendencia (ej. Peach Fuzz)" },
      { value: "alto_contraste", label: "Alto contraste / Blanco y negro" },
      { value: "tonos_pastel", label: "Tonos pastel" },
      { value: "colores_neon", label: "Colores neón / Cyberpunk" },
      { value: "tonos_tierra", label: "Tonos tierra / Naturales" },
      { value: "monocromatico", label: "Monocromático" },
      { value: "colores_calidos", label: "Colores cálidos (rojos, naranjas)" },
      { value: "colores_frios", label: "Colores fríos (azules, verdes)" },
    ],
    angulos_camara: [
      { value: "pov_angulo", label: "POV (Point of View)" },
      { value: "selfie_dinamico", label: "Selfie dinámico (movimiento)" },
      { value: "plano_cenital", label: "Plano cenital (desde arriba)" },
      { value: "slow_mo_timelapse", label: "Cámara lenta / Rápida (Slow-mo/Timelapse)" },
      { value: "zoom_rapido", label: "Zoom rápido / Dolly zoom" },
      { value: "plano_detalle", label: "Plano detalle / Macro" },
      { value: "camara_en_mano", label: "Cámara en mano / Estilo documental" },
      { value: "plano_secuencia", label: "Plano secuencia (sin cortes)" },
    ],
    efectos_sonido: [
      { value: "sonidos_virales", label: "Sonidos virales de TikTok/Reels" },
      { value: "voz_en_off_tts", label: "Voz en off (Text-to-speech)" },
      { value: "musica_lofi", label: "Música Lo-fi de fondo" },
      { value: "sonidos_memes", label: "Sonidos de memes populares" },
      { value: "silencio_dramatico", label: "Silencio dramático" },
      { value: "efectos_transicion", label: "Efectos de transición (swoosh, etc.)" },
      { value: "asmr", label: "ASMR (sonidos satisfactorios)" },
      { value: "sin_efectos", label: "Sin efectos, solo voz natural" },
    ],
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Generador de Videos Virales</CardTitle>
        <CardDescription>Ingresa los detalles para generar ideas de videos virales.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="space-y-2">
          <Label htmlFor="tema_video">Tema del Video</Label>
          <Input
            id="tema_video"
            placeholder="Ej: Consejos para emprendedores"
            value={formData.tema_video}
            onChange={handleChange}
          />
        </div>

        {(Object.keys(options) as Array<keyof typeof options>).map((field) => (
          <div className="space-y-2" key={field}>
            <Label htmlFor={field}>
              {field
                .split("_")
                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(" ")}
            </Label>
            <Select
              value={isOtroSelected(field) ? "otro" : formData[field]}
              onValueChange={(value) => handleSelectChange(field, value)}
            >
              <SelectTrigger>
                <SelectValue placeholder={`Selecciona ${field.replace("_", " ")}`} />
              </SelectTrigger>
              <SelectContent>
                {options[field].map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
                <SelectItem value="otro">Otro</SelectItem>
              </SelectContent>
            </Select>
            {isOtroSelected(field) && (
              <Input
                placeholder={`Describe tu ${field.replace("_", " ")} personalizado`}
                value={customFields[field] || ""}
                onChange={(e) => handleCustomFieldChange(field, e.target.value)}
              />
            )}
          </div>
        ))}
      </CardContent>
      <CardFooter>
        <Button onClick={handleSubmit}>Generar Ideas</Button>
      </CardFooter>
    </Card>
  )
}

export default ViralVideoGenerator
