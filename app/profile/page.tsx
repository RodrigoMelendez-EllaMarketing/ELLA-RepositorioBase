"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useUserStore } from "@/lib/store/user-store"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import Link from "next/link"
import { Library, Settings } from "lucide-react"
import { getUserVideosWithOptions } from "@/lib/services/video-service"

export default function ProfilePage() {
  const { user, isAuthenticated } = useUserStore()
  const router = useRouter()
  const [stats, setStats] = useState({
    totalVideos: 0,
    generatedVideos: 0,
  })
  const [loading, setLoading] = useState(true)

  // Redirigir si no está autenticado
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth")
    }
  }, [isAuthenticated, router])

  // Cargar estadísticas del usuario
  useEffect(() => {
    const fetchUserStats = async () => {
      if (!user?.id) {
        setLoading(false)
        return
      }

      try {
        // Obtener videos del usuario
        const videosResult = await getUserVideosWithOptions(user.id)

        if (videosResult.success && videosResult.videos) {
          const videos = videosResult.videos
          const completedVideos = videos.filter((video) => video.status === "completed")

          setStats({
            totalVideos: videos.length,
            generatedVideos: completedVideos.length,
          })
        } else {
          // Si hay error o no hay videos, mantener en 0
          setStats({
            totalVideos: 0,
            generatedVideos: 0,
          })
        }
      } catch (error) {
        console.error("Error fetching user stats:", error)
        // En caso de error, mantener estadísticas en 0
        setStats({
          totalVideos: 0,
          generatedVideos: 0,
        })
      } finally {
        setLoading(false)
      }
    }

    fetchUserStats()
  }, [user?.id])

  // Obtener la primera letra del email del usuario
  const userInitial = user?.email ? user.email.charAt(0).toUpperCase() : "U"
  const userEmail = user?.email || "usuario@ejemplo.com"

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="container py-10">
      <h1 className="text-3xl font-bold mb-8 text-center">Perfil de usuario</h1>

      <div className="flex justify-center items-start gap-8">
        {/* Cards centrados y uno al lado del otro */}
        <div className="flex gap-8">
          <Card className="w-[400px] min-h-[320px] shadow-lg">
            <CardContent className="pt-8">
              <div className="flex flex-col items-center space-y-6">
                <div className="relative">
                  <Avatar className="h-28 w-28">
                    <AvatarFallback className="text-3xl bg-blue-600 text-white">{userInitial}</AvatarFallback>
                  </Avatar>
                </div>

                <div className="space-y-2 text-center">
                  <h2 className="text-2xl font-bold">{userEmail}</h2>
                  <p className="text-sm text-muted-foreground">Usuario registrado</p>
                </div>
                <div className="flex gap-3 w-full pt-2">
                  <Link href="/settings" className="flex-1">
                    <Button variant="outline" className="w-full bg-transparent hover:bg-gray-50">
                      <Settings className="mr-2 h-4 w-4" />
                      Editar perfil
                    </Button>
                  </Link>
                  <Link href="/dashboard-client" className="flex-1">
                    <Button className="w-full bg-blue-600 hover:bg-blue-700">
                      <Library className="mr-2 h-4 w-4" />
                      Mi biblioteca
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="w-[400px] min-h-[320px] shadow-lg">
            <CardHeader className="text-center pb-6">
              <CardTitle className="text-2xl">Estadísticas</CardTitle>
              <CardDescription className="text-base">Resumen de tu actividad</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium">Videos totales</span>
                  <span className="font-bold text-lg text-blue-600">{loading ? "..." : stats.totalVideos}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium">Videos completados</span>
                  <span className="font-bold text-lg text-green-600">{loading ? "..." : stats.generatedVideos}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
