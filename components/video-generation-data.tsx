"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/components/ui/use-toast"

interface VideoGenerationDataProps {
  videoId: string
}

export function VideoGenerationData({ videoId }: VideoGenerationDataProps) {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [data, setData] = useState<any>({
    titulo: "",
    tema: "",
    script_voiceover: null,
    prompts_imagenes: null,
    prompts_videos: null,
    estructura_clips: null,
    prompt_videogen: null,
    prompt_musica_videogen: null,
  })

  // Cargar datos al iniciar
  useEffect(() => {
    if (!videoId) return

    const fetchData = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/api/videos/${videoId}/generation-data`)

        if (!response.ok) {
          throw new Error("Error al cargar datos")
        }

        const result = await response.json()

        // Formatear los datos JSON para mostrarlos
        const formattedData = {
          titulo: result.titulo || "",
          tema: result.tema || "",
          script_voiceover: result.script_voiceover ? JSON.stringify(result.script_voiceover, null, 2) : "",
          prompts_imagenes: result.prompts_imagenes ? JSON.stringify(result.prompts_imagenes, null, 2) : "",
          prompts_videos: result.prompts_videos ? JSON.stringify(result.prompts_videos, null, 2) : "",
          estructura_clips: result.estructura_clips ? JSON.stringify(result.estructura_clips, null, 2) : "",
          prompt_videogen: result.prompt_videogen ? JSON.stringify(result.prompt_videogen, null, 2) : "",
          prompt_musica_videogen: result.prompt_musica_videogen
            ? JSON.stringify(result.prompt_musica_videogen, null, 2)
            : "",
        }

        setData(formattedData)
      } catch (error) {
        console.error("Error al cargar datos de generación:", error)
        toast({
          title: "Error",
          description: "No se pudieron cargar los datos de generación",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [videoId, toast])

  // Guardar datos
  const handleSave = async () => {
    try {
      setSaving(true)

      // Convertir strings a JSON para los campos que son JSONB
      const dataToSave = {
        titulo: data.titulo,
        tema: data.tema,
        script_voiceover: data.script_voiceover ? JSON.parse(data.script_voiceover) : null,
        prompts_imagenes: data.prompts_imagenes ? JSON.parse(data.prompts_imagenes) : null,
        prompts_videos: data.prompts_videos ? JSON.parse(data.prompts_videos) : null,
        estructura_clips: data.estructura_clips ? JSON.parse(data.estructura_clips) : null,
        prompt_videogen: data.prompt_videogen ? JSON.parse(data.prompt_videogen) : null,
        prompt_musica_videogen: data.prompt_musica_videogen ? JSON.parse(data.prompt_musica_videogen) : null,
      }

      const response = await fetch(`/api/videos/${videoId}/generation-data`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(dataToSave),
      })

      if (!response.ok) {
        throw new Error("Error al guardar datos")
      }

      toast({
        title: "Éxito",
        description: "Datos de generación guardados correctamente",
        variant: "default",
      })
    } catch (error) {
      console.error("Error al guardar datos de generación:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Error al guardar los datos de generación",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  // Manejar cambios en los campos
  const handleChange = (field: string, value: string) => {
    setData((prev: any) => ({
      ...prev,
      [field]: value,
    }))
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Datos de Generación</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center items-center h-40">
            <p>Cargando datos...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Datos de Generación</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="basic">
          <TabsList className="mb-4">
            <TabsTrigger value="basic">Básico</TabsTrigger>
            <TabsTrigger value="script">Script</TabsTrigger>
            <TabsTrigger value="prompts">Prompts</TabsTrigger>
            <TabsTrigger value="estructura">Estructura</TabsTrigger>
          </TabsList>

          <TabsContent value="basic">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Título</label>
                <Textarea
                  value={data.titulo}
                  onChange={(e) => handleChange("titulo", e.target.value)}
                  placeholder="Título del video"
                  rows={2}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Tema</label>
                <Textarea
                  value={data.tema}
                  onChange={(e) => handleChange("tema", e.target.value)}
                  placeholder="Tema central del video"
                  rows={3}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="script">
            <div>
              <label className="block text-sm font-medium mb-1">Script para Voiceover (JSON)</label>
              <Textarea
                value={data.script_voiceover}
                onChange={(e) => handleChange("script_voiceover", e.target.value)}
                placeholder="Script por clip, para voz generada (formato JSON)"
                rows={10}
                className="font-mono text-sm"
              />
            </div>
          </TabsContent>

          <TabsContent value="prompts">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Prompts para Imágenes (JSON)</label>
                <Textarea
                  value={data.prompts_imagenes}
                  onChange={(e) => handleChange("prompts_imagenes", e.target.value)}
                  placeholder="Lista de prompts para Runway imagen (formato JSON)"
                  rows={6}
                  className="font-mono text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Prompts para Videos (JSON)</label>
                <Textarea
                  value={data.prompts_videos}
                  onChange={(e) => handleChange("prompts_videos", e.target.value)}
                  placeholder="Lista de prompts para Runway video (formato JSON)"
                  rows={6}
                  className="font-mono text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Prompt para Videogen (JSON)</label>
                <Textarea
                  value={data.prompt_videogen}
                  onChange={(e) => handleChange("prompt_videogen", e.target.value)}
                  placeholder="Prompt final para Videogen (formato JSON)"
                  rows={4}
                  className="font-mono text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Música y SFX para Videogen (JSON)</label>
                <Textarea
                  value={data.prompt_musica_videogen}
                  onChange={(e) => handleChange("prompt_musica_videogen", e.target.value)}
                  placeholder="Música y SFX para Videogen (formato JSON)"
                  rows={4}
                  className="font-mono text-sm"
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="estructura">
            <div>
              <label className="block text-sm font-medium mb-1">Estructura de Clips (JSON)</label>
              <Textarea
                value={data.estructura_clips}
                onChange={(e) => handleChange("estructura_clips", e.target.value)}
                placeholder="Tabla de estructura por clip (formato JSON)"
                rows={10}
                className="font-mono text-sm"
              />
            </div>
          </TabsContent>

          <div className="mt-4 flex justify-end">
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "Guardando..." : "Guardar Datos"}
            </Button>
          </div>
        </Tabs>
      </CardContent>
    </Card>
  )
}
