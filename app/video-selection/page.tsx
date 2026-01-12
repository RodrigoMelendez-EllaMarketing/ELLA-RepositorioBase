"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChevronLeft, Video, Mic, FileText, Newspaper, ArrowRight, Zap, Users } from "lucide-react"
import { useRouter } from "next/navigation"
import { useUserStore } from "@/lib/store/user-store"
import Link from "next/link"

const videoTypes = [
  {
    id: "general",
    title: "Video General",
    description: "Videos personalizados con múltiples opciones de estilo, tono y formato narrativo",
    icon: Video,
    color: "blue",
    features: [
      "Múltiples estilos visuales",
      "Tono personalizable",
      "Formato narrativo flexible",
      "Optimizado para virales",
    ],
    route: "/quiz",
    estimatedTime: "5-10 min",
    difficulty: "Fácil",
  },
  {
    id: "podcast",
    title: "Video Podcast",
    description: "Convierte tus podcasts en videos virales con visualizaciones atractivas",
    icon: Mic,
    color: "green",
    features: ["Subida de audio", "Visualizaciones automáticas", "Múltiples estilos", "Forma de onda"],
    route: "/video-podcast",
    estimatedTime: "3-5 min",
    difficulty: "Muy fácil",
  },
  {
    id: "guion",
    title: "Video Guión Narrativo",
    description: "Crea videos con guiones estructurados y narrativas envolventes",
    icon: FileText,
    color: "purple",
    features: ["Guiones por clip", "Personajes definidos", "Narrativa estructurada", "Múltiples escenarios"],
    route: "/video-guion-narrativo",
    estimatedTime: "10-15 min",
    difficulty: "Intermedio",
  },
  {
    id: "news",
    title: "Automatización Noticias",
    description: "Automatiza la creación de videos informativos basados en noticias actuales",
    icon: Newspaper,
    color: "red",
    features: ["Automatización completa", "Noticias en tiempo real", "Múltiples categorías", "Publicación automática"],
    route: "/automatizacion-noticias",
    estimatedTime: "5-8 min",
    difficulty: "Intermedio",
  },
]

const getColorClasses = (color: string) => {
  const colors = {
    blue: {
      icon: "text-blue-600",
      badge: "bg-blue-100 text-blue-800",
      gradient: "from-blue-600 to-blue-700",
      hover: "hover:border-blue-300",
    },
    green: {
      icon: "text-green-600",
      badge: "bg-green-100 text-green-800",
      gradient: "from-green-600 to-green-700",
      hover: "hover:border-green-300",
    },
    purple: {
      icon: "text-purple-600",
      badge: "bg-purple-100 text-purple-800",
      gradient: "from-purple-600 to-purple-700",
      hover: "hover:border-purple-300",
    },
    red: {
      icon: "text-red-600",
      badge: "bg-red-100 text-red-800",
      gradient: "from-red-600 to-red-700",
      hover: "hover:border-red-300",
    },
  }
  return colors[color as keyof typeof colors] || colors.blue
}

export default function VideoSelectionPage() {
  const router = useRouter()
  const { isAuthenticated } = useUserStore()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth")
    } else {
      setIsLoading(false)
    }
  }, [isAuthenticated, router])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900">
      <div className="container mx-auto py-8 max-w-6xl">
        <div className="mb-8">
          <Button
            onClick={() => router.back()}
            className="mb-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium border-2 border-blue-200 hover:border-blue-300 shadow-lg hover:shadow-xl transition-all duration-300 rounded-lg"
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Selecciona el Tipo de Video
          </h1>
          <p className="text-xl text-gray-600 font-medium">
            Elige el formato que mejor se adapte a tu contenido y objetivos
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 ">
          {videoTypes.map((type) => {
            const colorClasses = getColorClasses(type.color)
            const IconComponent = type.icon

            return (
              <Card
                key={type.id}
                className={`border-2 border-gray-200 ${colorClasses.hover} bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 transition-all duration-300 hover:shadow-xl group cursor-pointer`}>
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-3 rounded-lg bg-gray-50 group-hover:bg-white transition-colors`}>
                        <IconComponent className={`h-8 w-8 ${colorClasses.icon}`} />
                      </div>
                      <div>
                        <CardTitle className="text-xl font-bold text-gray-900 dark:text-white">{type.title}</CardTitle>
                      </div>
                    </div>
                  </div>
                  <CardDescription className="text-base text-gray-600 font-medium mt-3">
                    {type.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="pt-0">
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900 mb-2 dark:text-white">Características principales:</h4>
                      <ul className="space-y-1">
                        {type.features.map((feature, index) => (
                          <li key={index} className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                            <div className={`w-1.5 h-1.5 rounded-full ${colorClasses.icon.replace("text-", "bg-")}`} />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-gray-100">
                      <Button
                        size="lg"
                        variant="outline"
                        className="border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-3 bg-transparent text-base font-medium w-full"
                        onClick={() => router.push(type.route)}
                      >
                        Crear {type.title}
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Help Section */}
        <Card className="mt-12 border border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl font-bold 
              text-gray-900 dark:text-gray-100">
              <Zap className="h-5 w-5 text-blue-600 dark:text-yellow-400" />
              ¿No estás seguro cuál elegir?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <Users className="h-8 w-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
                <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-base">
                  Para principiantes
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                  Comienza con Video General o Video Podcast
                </p>
              </div>
              <div className="text-center">
                <FileText className="h-8 w-8 text-purple-600 dark:text-purple-400 mx-auto mb-2" />
                <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-base">
                  Para narrativas complejas
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                  Usa Video Guión Narrativo
                </p>
              </div>
              <div className="text-center">
                <Newspaper className="h-8 w-8 text-red-600 dark:text-red-400 mx-auto mb-2" />
                <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-base">
                  Para contenido automático
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                  Configura Automatización de Noticias
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
