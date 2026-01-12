"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useUserStore } from "@/lib/store/user-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowRight, Zap, Users, TrendingUp, Star, Video, Library, Mic, FileText, Newspaper, Sparkles, Clock, Shield } from "lucide-react"

export default function HomePage() {
  const router = useRouter()
  const { isAuthenticated, user } = useUserStore()
  const [isLoading, setIsLoading] = useState(true)
  const [hoveredCard, setHoveredCard] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 800)
    return () => clearTimeout(timer)
  }, [])

const handleLibraryClick = () => { if (isAuthenticated) { router.push("/dashboard-client") } else { router.push("/auth") } }

const handleCreationClick = () => { if (isAuthenticated) { router.push("/quiz") } else { router.push("/auth") } }
 const handleListClick = () => { router.push("/video-selection") }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="relative">
          <div className="animate-spin rounded-full h-24 w-24 border-4 border-blue-200"></div>
          <div className="absolute top-0 left-0 animate-spin rounded-full h-24 w-24 border-t-4 border-blue-600"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900 overflow-hidden">
      {/* Elementos decorativos de fondo */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-blue-200 to-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-10"></div>
      </div>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20 relative">
        <div className="text-center max-w-4xl mx-auto animate-fadeIn">
          <Badge className="mb-6 bg-gradient-to-r from-blue-500 to-purple-500 text-white border-0 text-base font-semibold px-4 py-2 shadow-lg animate-bounce" style={{animationDuration: '3s'}}>
            <Sparkles className="mr-2 h-4 w-4" />
            Generador de Videos Virales con IA
          </Badge>
          <h1 className="text-5xl md:text-7xl font-black mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent animate-gradient bg-300">
            Crea Videos Virales en Minutos
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-10 leading-relaxed font-medium max-w-3xl mx-auto">
            Transforma tus ideas en videos virales para TikTok, Instagram y YouTube usando inteligencia artificial
            avanzada. <span className="text-blue-600 font-bold">Sin experiencia técnica requerida.</span>
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            {isAuthenticated ? (
              <>
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-6 text-lg font-semibold shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-200"
                  onClick={handleListClick}
                >
                  <Video className="mr-2 h-5 w-5" />
                  Crear Video
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50 px-8 py-6 text-lg font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-200"
                  onClick={handleLibraryClick}
                >
                  <Library className="mr-2 h-5 w-5" />
                  Mi Biblioteca
                </Button>
              </>
            ) : (
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-10 py-6 text-lg font-semibold shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-200 group"
              >
                <Link href="/auth">
                  Comenzar Gratis
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-14">
          <h2 className="text-4xl md:text-5xl font-black mb-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            ¿Por qué elegir nuestro generador?
          </h2>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto text-lg font-medium">
            Nuestra plataforma combina la última tecnología de IA con estrategias probadas de contenido viral
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          <Card className="border-0 shadow-xl hover:shadow-2xl transition-all duration-300 bg-gradient-to-br from-blue-50 to-white dark:from-gray-800 dark:to-gray-900 group hover:-translate-y-2">
            <CardHeader>
              <div className="h-14 w-14 bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-xl font-bold text-gray-900 dark:text-white">Generación Ultra Rápida</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-300 text-base">
                Crea videos profesionales en menos de 5 minutos. Nuestra IA optimiza cada elemento para máximo
                engagement.
              </p>
              <div className="flex items-center mt-4 text-blue-600">
                <Clock className="h-4 w-4 mr-2" />
                <span className="text-sm font-semibold">5 min promedio</span>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-xl hover:shadow-2xl transition-all duration-300 bg-gradient-to-br from-green-50 to-white dark:from-gray-800 dark:to-gray-900 group hover:-translate-y-2">
            <CardHeader>
              <div className="h-14 w-14 bg-gradient-to-r from-green-500 to-green-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <TrendingUp className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-xl font-bold text-gray-900 dark:text-white">Algoritmos Optimizados</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-300 text-base">
                Entrenados con millones de videos virales para entender qué funciona en cada plataforma social.
              </p>
              <div className="flex items-center mt-4 text-green-600">
                <Star className="h-4 w-4 mr-2" />
                <span className="text-sm font-semibold">99% de precisión</span>
              </div>
            </CardContent>
          </Card>
          
          <Card className="border-0 shadow-xl hover:shadow-2xl transition-all duration-300 bg-gradient-to-br from-purple-50 to-white dark:from-gray-800 dark:to-gray-900 group hover:-translate-y-2">
            <CardHeader>
              <div className="h-14 w-14 bg-gradient-to-r from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Users className="h-8 w-8 text-white" />
              </div>
              <CardTitle className="text-xl font-bold text-gray-900 dark:text-white">Multi-Plataforma</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-300 text-base">
                Optimiza automáticamente para TikTok, Instagram Reels, YouTube Shorts y más plataformas.
              </p>
              <div className="flex items-center mt-4 text-purple-600">
                <Shield className="h-4 w-4 mr-2" />
                <span className="text-sm font-semibold">10+ plataformas</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Video Types Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="bg-gradient-to-r from-blue-100 via-purple-50 to-pink-100 dark:from-gray-800 dark:to-gray-900 rounded-3xl p-12">
          <div className="text-center mb-14">
            <h2 className="text-4xl md:text-5xl font-black mb-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Tipos de Videos Disponibles
            </h2>
            <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto text-lg font-medium">
              Elige el tipo de video que mejor se adapte a tu contenido y audiencia
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Video, color: "blue", title: "Video General", desc: "Videos personalizados con múltiples opciones de estilo, tono y formato narrativo.", path: "/quiz" },
              { icon: Mic, color: "green", title: "Video Podcast", desc: "Convierte tus podcasts en videos virales con visualizaciones atractivas.", path: "/video-podcast" },
              { icon: FileText, color: "purple", title: "Video Guión Narrativo", desc: "Crea videos con guiones estructurados y narrativas envolventes.", path: "/video-guion-narrativo" },
              { icon: Newspaper, color: "red", title: "Automatización Noticias", desc: "Automatiza la creación de videos informativos basados en noticias actuales.", path: "/automatizacion-noticias" }
            ].map((item, index) => {
              const Icon = item.icon
              return (
                <Card 
                  key={index}
                  className="border-0 shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer group bg-white dark:bg-gray-800 hover:-translate-y-2"
                  onMouseEnter={() => setHoveredCard(index)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <CardHeader className="text-center">
                    <div className={`h-16 w-16 bg-gradient-to-r from-${item.color}-400 to-${item.color}-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                      <Icon className="h-8 w-8 text-white" />
                    </div>
                    <CardTitle className="text-lg font-bold text-gray-900 dark:text-white">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 dark:text-gray-300 text-sm text-center mb-6">
                      {item.desc}
                    </p>
                    <Button 
                      asChild
                      className={`w-full bg-gradient-to-r from-${item.color}-500 to-${item.color}-600 hover:from-${item.color}-600 hover:to-${item.color}-700 text-white font-semibold transition-all duration-200 ${hoveredCard === index ? 'scale-105' : ''}`}
                    >
                      <Link href={item.path}>
                        Crear Ahora
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>
      
      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-black mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            ¿Listo para crear tu primer video viral?
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto font-medium">
            Únete a miles de creadores que ya están usando nuestra plataforma para hacer crecer su audiencia
          </p>
          
          <div className="bg-gradient-to-r from-blue-100 to-purple-100 dark:from-gray-800 dark:to-gray-900 rounded-2xl p-8 mb-8 max-w-xl mx-auto">
            <div className="flex justify-around">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">✨</div>
                <div className="text-sm text-gray-600 dark:text-gray-300 mt-1">Sin tarjeta</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">🚀</div>
                <div className="text-sm text-gray-600 dark:text-gray-300 mt-1">Rápido</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-pink-600">💯</div>
                <div className="text-sm text-gray-600 dark:text-gray-300 mt-1">Garantizado</div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            {isAuthenticated ? (
              <>
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-10 py-6 text-lg font-semibold shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-200"
                  onClick={handleListClick}
                >
                  <Video className="mr-2 h-5 w-5" />
                  Crear Video Ahora
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 px-10 py-6 text-lg font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-200"
                  onClick={handleLibraryClick}
                >
                  <Library className="mr-2 h-5 w-5" />
                  Ver Mi Biblioteca
                </Button>
              </>
            ) : (
              <Button
                asChild
                size="lg"
                className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-700 hover:via-purple-700 hover:to-pink-700 text-white px-12 py-6 text-lg font-semibold shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-200 group"
              >
                <Link href="/auth">
                  Comenzar Gratis Ahora
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-2 transition-transform" />
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
