"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/components/ui/use-toast"
import { Plus, Trash, Save, Film, FileText, ImageIcon, Music, Type, PaintBucket } from "lucide-react"
import type { VideoStructure } from "@/lib/services/video-structure-service"
import { supabase } from "@/lib/supabase/client";

interface VideoStructureEditorProps {
  videoId?: string
  originalVideoId?: string
}

export function VideoStructureEditor({ videoId, originalVideoId }: VideoStructureEditorProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [videoStructure, setVideoStructure] = useState<VideoStructure>({
    id: "",
    title: "",
    topic: "",
    hook: "",
    format: "",
    duration: "",
    keywords: "",
    restricted_words: "",
    banned_topics: "",
    typography: "",
    music_source: "",
    b_roll_source: [],
    sound_effects_source: "",
    ai_voice_over: false,
    subtitles: false,
    b_roll: false,
    sources: "",
  })

  const [clips, setClips] = useState<Array<any>>([])
  const [activeClipIndex, setActiveClipIndex] = useState(0)

  // Load existing video structure if videoId is provided
  useEffect(() => {
    if (videoId) {
      loadVideoStructure(videoId)
    } else if (originalVideoId) {
      // If creating a new structure based on an existing video, load some basic info
      loadOriginalVideoInfo(originalVideoId)
    }
  }, [videoId, originalVideoId])

  const loadVideoStructure = async (id: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/video-structure?videoId=${id}`)

      if (!response.ok) {
        throw new Error("Error al cargar la estructura del video")
      }

      const data = await response.json()

      if (data.success) {
        setVideoStructure(data.video)
        setClips(data.clips || [])
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: data.error || "No se pudo cargar la estructura del video",
        })
      }
    } catch (error) {
      console.error("Error al cargar la estructura del video:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo cargar la estructura del video",
      })
    } finally {
      setLoading(false)
    }
  }

  const loadOriginalVideoInfo = async (id: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/videos/${id}`)

      if (!response.ok) {
        throw new Error("Error al cargar la información del video original")
      }

      const data = await response.json()

      // Set basic info from original video
      setVideoStructure((prev) => ({
        ...prev,
        title: `Estructura para: ${data.title || "Video sin título"}`,
        original_video_id: id,
      }))

      // Add a default empty clip
      addNewClip()
    } catch (error) {
      console.error("Error al cargar la información del video original:", error)
      // Add a default empty clip anyway
      addNewClip()
    } finally {
      setLoading(false)
    }
  }

  const handleVideoStructureChange = (field: keyof VideoStructure, value: any) => {
    setVideoStructure((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleClipChange = (index: number, field: string, value: any) => {
    setClips((prev) => {
      const newClips = [...prev]
      newClips[index] = {
        ...newClips[index],
        [field]: value,
      }
      return newClips
    })
  }

  const handleNestedClipChange = (index: number, nestedField: string, field: string, value: any) => {
    setClips((prev) => {
      const newClips = [...prev]
      newClips[index] = {
        ...newClips[index],
        [nestedField]: {
          ...(newClips[index][nestedField] || {}),
          [field]: value,
        },
      }
      return newClips
    })
  }

  const addNewClip = () => {
    const newClipNumber = clips.length > 0 ? Math.max(...clips.map((c) => c.clip_number || 0)) + 1 : 1

    setClips((prev) => [
      ...prev,
      {
        clip_number: newClipNumber,
        tiempo: "",
        descripcion_visual: "",
        disrupcion_aplicada: "",
        guion: {
          texto: "",
        },
        instruccion_visual: {
          paleta: "",
          emocion: "",
          estilo: "",
          encuadre: "",
        },
        textos_pantalla: [],
        musica_sfx: {
          musica: "",
          sfx: "",
        },
        prompts_imagen: [],
        prompts_video: [],
      },
    ])

    // Set the new clip as active
    setActiveClipIndex(clips.length)
  }

  const removeClip = (index: number) => {
    setClips((prev) => {
      const newClips = [...prev]
      newClips.splice(index, 1)
      return newClips
    })

    // Adjust active clip index if needed
    if (activeClipIndex >= index && activeClipIndex > 0) {
      setActiveClipIndex(activeClipIndex - 1)
    }
  }

  const addTextoPantalla = (clipIndex: number) => {
    setClips((prev) => {
      const newClips = [...prev]
      if (!newClips[clipIndex].textos_pantalla) {
        newClips[clipIndex].textos_pantalla = []
      }
      newClips[clipIndex].textos_pantalla.push({ texto: "" })
      return newClips
    })
  }

  const removeTextoPantalla = (clipIndex: number, textoIndex: number) => {
    setClips((prev) => {
      const newClips = [...prev]
      newClips[clipIndex].textos_pantalla.splice(textoIndex, 1)
      return newClips
    })
  }

  const handleTextoChange = (clipIndex: number, textoIndex: number, value: string) => {
    setClips((prev) => {
      const newClips = [...prev]
      newClips[clipIndex].textos_pantalla[textoIndex].texto = value
      return newClips
    })
  }

  const addPromptImagen = (clipIndex: number) => {
    setClips((prev) => {
      const newClips = [...prev]
      if (!newClips[clipIndex].prompts_imagen) {
        newClips[clipIndex].prompts_imagen = []
      }
      newClips[clipIndex].prompts_imagen.push({ prompt_text: "" })
      return newClips
    })
  }

  const removePromptImagen = (clipIndex: number, promptIndex: number) => {
    setClips((prev) => {
      const newClips = [...prev]
      newClips[clipIndex].prompts_imagen.splice(promptIndex, 1)
      return newClips
    })
  }

  const handlePromptImagenChange = (clipIndex: number, promptIndex: number, value: string) => {
    setClips((prev) => {
      const newClips = [...prev]
      newClips[clipIndex].prompts_imagen[promptIndex].prompt_text = value
      return newClips
    })
  }

  const addPromptVideo = (clipIndex: number) => {
    setClips((prev) => {
      const newClips = [...prev]
      if (!newClips[clipIndex].prompts_video) {
        newClips[clipIndex].prompts_video = []
      }
      newClips[clipIndex].prompts_video.push({
        subject: "",
        action: "",
        environment: "",
        lighting: "",
        camera: "",
        style: "",
        effects: "",
      })
      return newClips
    })
  }

  const removePromptVideo = (clipIndex: number, promptIndex: number) => {
    setClips((prev) => {
      const newClips = [...prev]
      newClips[clipIndex].prompts_video.splice(promptIndex, 1)
      return newClips
    })
  }

  const handlePromptVideoChange = (clipIndex: number, promptIndex: number, field: string, value: string) => {
    setClips((prev) => {
      const newClips = [...prev]
      newClips[clipIndex].prompts_video[promptIndex][field] = value
      return newClips
    })
  }

  const saveVideoStructure = async () => {
    try {
      setSaving(true)

      if (!videoStructure.title) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "El título del video es obligatorio",
        })
        return
      }

      const payload = {
        videoData: videoStructure,
        clips: clips,
        originalVideoId: originalVideoId,
      }

      const url = videoId ? `/api/video-structure/${videoId}` : "/api/video-structure"
      const method = videoId ? "PUT" : "POST"

      const session = await supabase.auth.getSession();
      const token = session?.data?.session?.access_token;
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (data.success) {
        toast({
          title: "Éxito",
          description: "Estructura de video guardada correctamente",
        })

        // If this is a new video structure, update the URL
        if (!videoId && data.videoId) {
          window.history.replaceState(null, "", `/video-structure/${data.videoId}`)
        }
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: data.error || "No se pudo guardar la estructura del video",
        })
      }
    } catch (error) {
      console.error("Error al guardar la estructura del video:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "No se pudo guardar la estructura del video",
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Estructura de Video</CardTitle>
          <CardDescription>Cargando estructura de video...</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center py-8">
          <div className="animate-spin h-8 w-8 border-4 border-blue-500 rounded-full border-t-transparent"></div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Información General del Video</CardTitle>
          <CardDescription>Datos básicos de la estructura del video</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Título</Label>
              <Input
                id="title"
                value={videoStructure.title || ""}
                onChange={(e) => handleVideoStructureChange("title", e.target.value)}
                placeholder="Título del video"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="topic">Tema</Label>
              <Input
                id="topic"
                value={videoStructure.topic || ""}
                onChange={(e) => handleVideoStructureChange("topic", e.target.value)}
                placeholder="Tema principal"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="hook">Hook</Label>
              <Input
                id="hook"
                value={videoStructure.hook || ""}
                onChange={(e) => handleVideoStructureChange("hook", e.target.value)}
                placeholder="Gancho inicial"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="format">Formato</Label>
              <Input
                id="format"
                value={videoStructure.format || ""}
                onChange={(e) => handleVideoStructureChange("format", e.target.value)}
                placeholder="Formato del video"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duración</Label>
              <Input
                id="duration"
                value={videoStructure.duration || ""}
                onChange={(e) => handleVideoStructureChange("duration", e.target.value)}
                placeholder="Duración aproximada"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="keywords">Keywords</Label>
              <Input
                id="keywords"
                value={videoStructure.keywords || ""}
                onChange={(e) => handleVideoStructureChange("keywords", e.target.value)}
                placeholder="Palabras clave separadas por comas"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Clips</CardTitle>
            <CardDescription>Estructura de clips del video</CardDescription>
          </div>
          <Button onClick={addNewClip} size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Añadir Clip
          </Button>
        </CardHeader>
        <CardContent>
          {clips.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No hay clips en esta estructura. Haz clic en "Añadir Clip" para comenzar.
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex overflow-x-auto pb-2 space-x-2">
                {clips.map((clip, index) => (
                  <Button
                    key={index}
                    variant={activeClipIndex === index ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveClipIndex(index)}
                    className="flex-shrink-0"
                  >
                    Clip {clip.clip_number}
                  </Button>
                ))}
              </div>

              {clips[activeClipIndex] && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-medium">Clip {clips[activeClipIndex].clip_number}</h3>
                    <Button variant="destructive" size="sm" onClick={() => removeClip(activeClipIndex)}>
                      <Trash className="mr-2 h-4 w-4" />
                      Eliminar Clip
                    </Button>
                  </div>

                  <Tabs defaultValue="basic">
                    <TabsList>
                      <TabsTrigger value="basic">
                        <Film className="mr-2 h-4 w-4" />
                        Información Básica
                      </TabsTrigger>
                      <TabsTrigger value="guion">
                        <FileText className="mr-2 h-4 w-4" />
                        Guión
                      </TabsTrigger>
                      <TabsTrigger value="visual">
                        <PaintBucket className="mr-2 h-4 w-4" />
                        Instrucciones Visuales
                      </TabsTrigger>
                      <TabsTrigger value="textos">
                        <Type className="mr-2 h-4 w-4" />
                        Textos en Pantalla
                      </TabsTrigger>
                      <TabsTrigger value="musica">
                        <Music className="mr-2 h-4 w-4" />
                        Música y SFX
                      </TabsTrigger>
                      <TabsTrigger value="prompts">
                        <ImageIcon className="mr-2 h-4 w-4" />
                        Prompts
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="basic" className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor={`clip-${activeClipIndex}-tiempo`}>Tiempo</Label>
                          <Input
                            id={`clip-${activeClipIndex}-tiempo`}
                            value={clips[activeClipIndex].tiempo || ""}
                            onChange={(e) => handleClipChange(activeClipIndex, "tiempo", e.target.value)}
                            placeholder="Duración o timestamp"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`clip-${activeClipIndex}-disrupcion`}>Disrupción Aplicada</Label>
                          <Input
                            id={`clip-${activeClipIndex}-disrupcion`}
                            value={clips[activeClipIndex].disrupcion_aplicada || ""}
                            onChange={(e) => handleClipChange(activeClipIndex, "disrupcion_aplicada", e.target.value)}
                            placeholder="Técnica disruptiva aplicada"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`clip-${activeClipIndex}-descripcion`}>Descripción Visual</Label>
                        <Textarea
                          id={`clip-${activeClipIndex}-descripcion`}
                          value={clips[activeClipIndex].descripcion_visual || ""}
                          onChange={(e) => handleClipChange(activeClipIndex, "descripcion_visual", e.target.value)}
                          placeholder="Descripción de lo que se ve en el clip"
                          rows={3}
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="guion" className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor={`clip-${activeClipIndex}-guion`}>Texto del Guión</Label>
                        <Textarea
                          id={`clip-${activeClipIndex}-guion`}
                          value={clips[activeClipIndex].guion?.texto || ""}
                          onChange={(e) => handleNestedClipChange(activeClipIndex, "guion", "texto", e.target.value)}
                          placeholder="Texto para voiceover o diálogo"
                          rows={6}
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="visual" className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor={`clip-${activeClipIndex}-paleta`}>Paleta de Colores</Label>
                          <Input
                            id={`clip-${activeClipIndex}-paleta`}
                            value={clips[activeClipIndex].instruccion_visual?.paleta || ""}
                            onChange={(e) =>
                              handleNestedClipChange(activeClipIndex, "instruccion_visual", "paleta", e.target.value)
                            }
                            placeholder="Paleta de colores a utilizar"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`clip-${activeClipIndex}-emocion`}>Emoción</Label>
                          <Input
                            id={`clip-${activeClipIndex}-emocion`}
                            value={clips[activeClipIndex].instruccion_visual?.emocion || ""}
                            onChange={(e) =>
                              handleNestedClipChange(activeClipIndex, "instruccion_visual", "emocion", e.target.value)
                            }
                            placeholder="Emoción a transmitir"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`clip-${activeClipIndex}-estilo`}>Estilo Visual</Label>
                          <Input
                            id={`clip-${activeClipIndex}-estilo`}
                            value={clips[activeClipIndex].instruccion_visual?.estilo || ""}
                            onChange={(e) =>
                              handleNestedClipChange(activeClipIndex, "instruccion_visual", "estilo", e.target.value)
                            }
                            placeholder="Estilo visual (ej: minimalista, vibrante)"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`clip-${activeClipIndex}-encuadre`}>Encuadre</Label>
                          <Input
                            id={`clip-${activeClipIndex}-encuadre`}
                            value={clips[activeClipIndex].instruccion_visual?.encuadre || ""}
                            onChange={(e) =>
                              handleNestedClipChange(activeClipIndex, "instruccion_visual", "encuadre", e.target.value)
                            }
                            placeholder="Tipo de encuadre o plano"
                          />
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="textos" className="space-y-4">
                      {!clips[activeClipIndex].textos_pantalla ||
                      clips[activeClipIndex].textos_pantalla.length === 0 ? (
                        <div className="text-center py-4 text-muted-foreground">
                          No hay textos en pantalla para este clip.
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {clips[activeClipIndex].textos_pantalla.map((texto, textoIndex) => (
                            <div key={textoIndex} className="flex space-x-2">
                              <div className="flex-grow">
                                <Input
                                  value={texto.texto || ""}
                                  onChange={(e) => handleTextoChange(activeClipIndex, textoIndex, e.target.value)}
                                  placeholder={`Texto en pantalla ${textoIndex + 1}`}
                                />
                              </div>
                              <Button
                                variant="destructive"
                                size="icon"
                                onClick={() => removeTextoPantalla(activeClipIndex, textoIndex)}
                              >
                                <Trash className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}

                      <Button variant="outline" size="sm" onClick={() => addTextoPantalla(activeClipIndex)}>
                        <Plus className="mr-2 h-4 w-4" />
                        Añadir Texto
                      </Button>
                    </TabsContent>

                    <TabsContent value="musica" className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor={`clip-${activeClipIndex}-musica`}>Música</Label>
                        <Textarea
                          id={`clip-${activeClipIndex}-musica`}
                          value={clips[activeClipIndex].musica_sfx?.musica || ""}
                          onChange={(e) =>
                            handleNestedClipChange(activeClipIndex, "musica_sfx", "musica", e.target.value)
                          }
                          placeholder="Descripción de la música de fondo"
                          rows={3}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`clip-${activeClipIndex}-sfx`}>Efectos de Sonido</Label>
                        <Textarea
                          id={`clip-${activeClipIndex}-sfx`}
                          value={clips[activeClipIndex].musica_sfx?.sfx || ""}
                          onChange={(e) => handleNestedClipChange(activeClipIndex, "musica_sfx", "sfx", e.target.value)}
                          placeholder="Efectos de sonido a utilizar"
                          rows={3}
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="prompts" className="space-y-6">
                      <div>
                        <div className="flex justify-between items-center mb-4">
                          <h4 className="font-medium">Prompts para Imágenes</h4>
                          <Button variant="outline" size="sm" onClick={() => addPromptImagen(activeClipIndex)}>
                            <Plus className="mr-2 h-4 w-4" />
                            Añadir Prompt
                          </Button>
                        </div>

                        {!clips[activeClipIndex].prompts_imagen ||
                        clips[activeClipIndex].prompts_imagen.length === 0 ? (
                          <div className="text-center py-4 text-muted-foreground">
                            No hay prompts de imagen para este clip.
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {clips[activeClipIndex].prompts_imagen.map((prompt, promptIndex) => (
                              <div key={promptIndex} className="space-y-2">
                                <div className="flex justify-between items-center">
                                  <Label htmlFor={`clip-${activeClipIndex}-prompt-imagen-${promptIndex}`}>
                                    Prompt de Imagen {promptIndex + 1}
                                  </Label>
                                  <Button
                                    variant="destructive"
                                    size="icon"
                                    onClick={() => removePromptImagen(activeClipIndex, promptIndex)}
                                  >
                                    <Trash className="h-4 w-4" />
                                  </Button>
                                </div>
                                <Textarea
                                  id={`clip-${activeClipIndex}-prompt-imagen-${promptIndex}`}
                                  value={prompt.prompt_text || ""}
                                  onChange={(e) =>
                                    handlePromptImagenChange(activeClipIndex, promptIndex, e.target.value)
                                  }
                                  placeholder="Prompt para generar imagen"
                                  rows={3}
                                />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-4">
                          <h4 className="font-medium">Prompts para Videos</h4>
                          <Button variant="outline" size="sm" onClick={() => addPromptVideo(activeClipIndex)}>
                            <Plus className="mr-2 h-4 w-4" />
                            Añadir Prompt
                          </Button>
                        </div>

                        {!clips[activeClipIndex].prompts_video || clips[activeClipIndex].prompts_video.length === 0 ? (
                          <div className="text-center py-4 text-muted-foreground">
                            No hay prompts de video para este clip.
                          </div>
                        ) : (
                          <div className="space-y-6">
                            {clips[activeClipIndex].prompts_video.map((prompt, promptIndex) => (
                              <div key={promptIndex} className="space-y-4 border p-4 rounded-md">
                                <div className="flex justify-between items-center">
                                  <h5 className="font-medium">Prompt de Video {promptIndex + 1}</h5>
                                  <Button
                                    variant="destructive"
                                    size="icon"
                                    onClick={() => removePromptVideo(activeClipIndex, promptIndex)}
                                  >
                                    <Trash className="h-4 w-4" />
                                  </Button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <Label htmlFor={`clip-${activeClipIndex}-prompt-video-${promptIndex}-subject`}>
                                      Sujeto
                                    </Label>
                                    <Input
                                      id={`clip-${activeClipIndex}-prompt-video-${promptIndex}-subject`}
                                      value={prompt.subject || ""}
                                      onChange={(e) =>
                                        handlePromptVideoChange(activeClipIndex, promptIndex, "subject", e.target.value)
                                      }
                                      placeholder="Sujeto principal"
                                    />
                                  </div>

                                  <div className="space-y-2">
                                    <Label htmlFor={`clip-${activeClipIndex}-prompt-video-${promptIndex}-action`}>
                                      Acción
                                    </Label>
                                    <Input
                                      id={`clip-${activeClipIndex}-prompt-video-${promptIndex}-action`}
                                      value={prompt.action || ""}
                                      onChange={(e) =>
                                        handlePromptVideoChange(activeClipIndex, promptIndex, "action", e.target.value)
                                      }
                                      placeholder="Acción que realiza"
                                    />
                                  </div>

                                  <div className="space-y-2">
                                    <Label htmlFor={`clip-${activeClipIndex}-prompt-video-${promptIndex}-environment`}>
                                      Entorno
                                    </Label>
                                    <Input
                                      id={`clip-${activeClipIndex}-prompt-video-${promptIndex}-environment`}
                                      value={prompt.environment || ""}
                                      onChange={(e) =>
                                        handlePromptVideoChange(
                                          activeClipIndex,
                                          promptIndex,
                                          "environment",
                                          e.target.value,
                                        )
                                      }
                                      placeholder="Entorno o escenario"
                                    />
                                  </div>

                                  <div className="space-y-2">
                                    <Label htmlFor={`clip-${activeClipIndex}-prompt-video-${promptIndex}-lighting`}>
                                      Iluminación
                                    </Label>
                                    <Input
                                      id={`clip-${activeClipIndex}-prompt-video-${promptIndex}-lighting`}
                                      value={prompt.lighting || ""}
                                      onChange={(e) =>
                                        handlePromptVideoChange(
                                          activeClipIndex,
                                          promptIndex,
                                          "lighting",
                                          e.target.value,
                                        )
                                      }
                                      placeholder="Tipo de iluminación"
                                    />
                                  </div>

                                  <div className="space-y-2">
                                    <Label htmlFor={`clip-${activeClipIndex}-prompt-video-${promptIndex}-camera`}>
                                      Cámara
                                    </Label>
                                    <Input
                                      id={`clip-${activeClipIndex}-prompt-video-${promptIndex}-camera`}
                                      value={prompt.camera || ""}
                                      onChange={(e) =>
                                        handlePromptVideoChange(activeClipIndex, promptIndex, "camera", e.target.value)
                                      }
                                      placeholder="Movimiento o ángulo de cámara"
                                    />
                                  </div>

                                  <div className="space-y-2">
                                    <Label htmlFor={`clip-${activeClipIndex}-prompt-video-${promptIndex}-style`}>
                                      Estilo
                                    </Label>
                                    <Input
                                      id={`clip-${activeClipIndex}-prompt-video-${promptIndex}-style`}
                                      value={prompt.style || ""}
                                      onChange={(e) =>
                                        handlePromptVideoChange(activeClipIndex, promptIndex, "style", e.target.value)
                                      }
                                      placeholder="Estilo visual"
                                    />
                                  </div>

                                  <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor={`clip-${activeClipIndex}-prompt-video-${promptIndex}-effects`}>
                                      Efectos
                                    </Label>
                                    <Input
                                      id={`clip-${activeClipIndex}-prompt-video-${promptIndex}-effects`}
                                      value={prompt.effects || ""}
                                      onChange={(e) =>
                                        handlePromptVideoChange(activeClipIndex, promptIndex, "effects", e.target.value)
                                      }
                                      placeholder="Efectos especiales"
                                    />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>
              )}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-end">
          <Button onClick={saveVideoStructure} disabled={saving}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Guardando..." : "Guardar Estructura"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
