"use client"

import { useState, useEffect, useRef } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Video, Mic, FileText, Newspaper, Plus } from "lucide-react"
import Link from "next/link"
import { useUserStore } from "@/lib/store/user-store"
import { useRouter } from "next/navigation"
import VideoLibrary from "@/components/video-library"
import { getUserVideosWithOptions } from "@/lib/services/video-service"
import PodcastCompletoLibrary from "@/components/PodcastCompletoLibrary"
import PodcastClipsLibrary from "@/components/PodcastClipsLibrary"

export default function BibliotecaPage() {
  const { isAuthenticated, user } = useUserStore()
  const router = useRouter()
  const [stats, setStats] = useState({
    total: 0,
    general: 0,
    podcast: 0,
    guion: 0,
    noticias: 0,
  })
  const [loading, setLoading] = useState(true)
  const [refreshSignal, setRefreshSignal] = useState(0)

  // Nueva función para actualizar stats
  const updateStats = async () => {
    setLoading(true);
    if (!user?.id) {
      setStats({
        total: 0,
        general: 0,
        podcast: 0,
        guion: 0,
        noticias: 0,
      });
      setLoading(false);
      return;
    }
    try {
      const allVideos = await getUserVideosWithOptions(user.id);
      if (allVideos.success && allVideos.videos) {
        const videos = allVideos.videos;
        setStats({
          total: videos.length,
          general: videos.filter((v) => v.type === "general").length,
          podcast: videos.filter((v) => v.type === "podcast").length,
          guion: videos.filter((v) => v.type === "guion_narrativo").length,
          noticias: videos.filter((v) => v.type === "noticias").length,
        });
      } else {
        setStats({
          total: 0,
          general: 0,
          podcast: 0,
          guion: 0,
          noticias: 0,
        });
      }
    } catch (error) {
      setStats({
        total: 0,
        general: 0,
        podcast: 0,
        guion: 0,
        noticias: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setRefreshSignal((prev) => prev + 1)
    updateStats()
  }

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth");
      return;
    }
    updateStats();
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Mi Biblioteca</h1>
          <p className="text-muted-foreground">Gestiona y visualiza todos tus videos creados</p>
        </div>
        <div className="flex gap-2">
          <Button asChild>
            <Link href="/video-selection">
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Video
            </Link>
          </Button>
          <Button variant="outline" onClick={handleRefresh}>
            Refrescar
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Videos</CardTitle>
            <Video className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : stats.total}</div>
            <p className="text-xs text-muted-foreground">Todos los tipos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Video General</CardTitle>
            <Video className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : stats.general}</div>
            <p className="text-xs text-muted-foreground">Videos personalizados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Video Podcast</CardTitle>
            <Mic className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : stats.podcast}</div>
            <p className="text-xs text-muted-foreground">De audio a video</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Video Guión Narrativo</CardTitle>
            <FileText className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : stats.guion}</div>
            <p className="text-xs text-muted-foreground">Narrativos</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Automatización Noticias</CardTitle>
            <Newspaper className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{loading ? "..." : stats.noticias}</div>
            <p className="text-xs text-muted-foreground">Automatizadas</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Acciones Rápidas</CardTitle>
          <CardDescription>Crea diferentes tipos de videos según tus necesidades</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2 bg-transparent" asChild>
              <Link href="/quiz">
                <Video className="h-8 w-8 text-blue-600" />
                <div className="text-center">
                  <div className="font-medium">Video General</div>
                  <div className="text-xs text-muted-foreground">Personalizado</div>
                </div>
              </Link>
            </Button>

            <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2 bg-transparent" asChild>
              <Link href="/video-podcast">
                <Mic className="h-8 w-8 text-green-600" />
                <div className="text-center">
                  <div className="font-medium">Video Podcast</div>
                  <div className="text-xs text-muted-foreground">De audio a video</div>
                </div>
              </Link>
            </Button>

            <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2 bg-transparent" asChild>
              <Link href="/video-guion-narrativo">
                <FileText className="h-8 w-8 text-purple-600" />
                <div className="text-center">
                  <div className="font-medium">Video Guión Narrativo</div>
                  <div className="text-xs text-muted-foreground">Con estructura</div>
                </div>
              </Link>
            </Button>

            <Button variant="outline" className="h-auto p-4 flex flex-col items-center gap-2 bg-transparent" asChild>
              <Link href="/automatizacion-noticias">
                <Newspaper className="h-8 w-8 text-red-600" />
                <div className="text-center">
                  <div className="font-medium">Automatización Noticias</div>
                  <div className="text-xs text-muted-foreground">Automatizadas</div>
                </div>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Video Library with Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>Biblioteca de Videos</CardTitle>
          <CardDescription>Explora y gestiona todos tus videos por categoría</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-6">
            {/* Tabs verticales a la izquierda */}
            <Tabs defaultValue="all" className="w-full flex flex-col md:flex-row gap-6">
              <TabsList className="flex md:flex-col w-full md:w-56 min-w-[180px] md:min-h-[400px] md:items-start md:justify-start">
                <TabsTrigger value="all" className="flex items-center gap-2 w-full">
                  <Video className="h-4 w-4" />
                  Todos
                </TabsTrigger>
                <TabsTrigger value="general" className="flex items-center gap-2 w-full">
                  <Video className="h-4 w-4" />
                  General
                </TabsTrigger>
                <TabsTrigger value="podcast" className="flex items-center gap-2 w-full">
                  <Mic className="h-4 w-4" />
                  Podcast
                </TabsTrigger>
                <TabsTrigger value="guion" className="flex items-center gap-2 w-full">
                  <FileText className="h-4 w-4" />
                  Guión
                </TabsTrigger>
                <TabsTrigger value="noticias" className="flex items-center gap-2 w-full">
                  <Newspaper className="h-4 w-4" />
                  Noticias
                </TabsTrigger>
                <TabsTrigger value="podcast_completo" className="flex items-center gap-2 w-full">
                  <Mic className="h-4 w-4" />
                  Podcast Completo subidos
                </TabsTrigger>
                <TabsTrigger value="podcast_clips" className="flex items-center gap-2 w-full">
                  <Video className="h-4 w-4" />
                  Clips de podcasts
                </TabsTrigger>
              </TabsList>
              {/* Contenido de videos a la derecha */}
              <div className="flex-1">
                <TabsContent value="all" className="mt-0 md:mt-0">
                  <VideoLibrary onVideoDeleted={updateStats} refreshSignal={refreshSignal} />
                </TabsContent>
                <TabsContent value="general" className="mt-0 md:mt-0">
                  <VideoLibrary filterType="general" onVideoDeleted={updateStats} refreshSignal={refreshSignal} />
                </TabsContent>
                <TabsContent value="podcast" className="mt-0 md:mt-0">
                  <VideoLibrary filterType="podcast" onVideoDeleted={updateStats} refreshSignal={refreshSignal} />
                </TabsContent>
                <TabsContent value="guion" className="mt-0 md:mt-0">
                  <VideoLibrary filterType="guion_narrativo" onVideoDeleted={updateStats} refreshSignal={refreshSignal} />
                </TabsContent>
                <TabsContent value="noticias" className="mt-0 md:mt-0">
                  <VideoLibrary filterType="noticias" onVideoDeleted={updateStats} refreshSignal={refreshSignal} />
                </TabsContent>
                <TabsContent value="podcast_completo" className="mt-0 md:mt-0">
                  <PodcastCompletoLibrary />
                </TabsContent>
                <TabsContent value="podcast_clips" className="mt-0 md:mt-0">
                  <PodcastClipsLibrary />
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
