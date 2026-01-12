"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Video, Download, Calendar, Clock, Play, Trash, Eye } from "lucide-react"
import { useUserStore } from "@/lib/store/user-store"
import { SupabaseStorageService } from "@/lib/services/supabase-storage-service"
import Link from "next/link"
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from "@/components/ui/dialog"

interface PodcastClipFile {
  name: string;
  id?: string;
  created_at?: string;
  last_accessed_at?: string;
  updated_at?: string;
  metadata?: any;
}

export default function PodcastClipsLibrary() {
  const { user } = useUserStore()
  const [files, setFiles] = useState<PodcastClipFile[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [fileToDelete, setFileToDelete] = useState<PodcastClipFile | null>(null)

  useEffect(() => {
    const fetchFiles = async () => {
      setLoading(true)
      if (!user?.id) {
        setFiles([])
        setLoading(false)
        return
      }
      const result = await SupabaseStorageService.listUserPodcastFinalFiles(user.id)
      if (result.success && result.files) {
        setFiles(result.files)
      } else {
        setFiles([])
      }
      setLoading(false)
    }
    fetchFiles()
  }, [user?.id])

  const filteredFiles = files.filter((file) => file.name.toLowerCase().includes(searchTerm.toLowerCase()))

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold">Clips de podcasts</h2>
          <p className="text-muted-foreground">
            {files.length} clip{files.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Input
            placeholder="Buscar clips..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="aspect-video bg-gray-200 rounded-t-lg"></div>
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : filteredFiles.length === 0 ? (
        <Card className="p-12 text-center">
          <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No hay clips de podcasts</h3>
          <p className="text-muted-foreground mb-4">
            {searchTerm
              ? "No se encontraron clips que coincidan con tu búsqueda"
              : "Aún no tienes clips de podcasts generados"}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFiles.map((file) => {
            const publicUrl = SupabaseStorageService.getPublicUrl(`PodcastFinal/${file.name}`)
            // Extraer el nombre del clip del nombre del archivo (remover userId y hash)
            const displayName = file.name.replace(/^.*?_/, "").replace(/_[a-f0-9-]+\./, ".")
            return (
              <Card key={file.name} className="group hover:shadow-lg transition-shadow">
                <div className="relative aspect-video bg-gray-100 rounded-t-lg overflow-hidden">
                  <div className="w-full h-full flex items-center justify-center">
                    <Video className="h-16 w-16 text-blue-600 opacity-60" />
                  </div>
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button size="sm" variant="secondary" asChild>
                      <Link href={`/podcast-clip/${encodeURIComponent(file.name)}`}>
                        <Eye className="h-4 w-4 mr-2" />
                        Ver Detalles
                      </Link>
                    </Button>
                  </div>
                </div>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">{displayName}</CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-1">
                        <Play className="h-4 w-4" />
                        <span>Clip de Podcast</span>
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      {/* Botón de eliminar */}
                      <Button variant="ghost" size="sm" onClick={() => setFileToDelete(file)}>
                        <Trash className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline" asChild>
                        <a
                          href={publicUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Play className="h-4 w-4 mr-1" /> Ver
                        </a>
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      <span>{file.metadata?.duration || "-"}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>{file.created_at ? new Date(file.created_at).toLocaleDateString() : "-"}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
      {/* Global Dialog para eliminar */}
      {fileToDelete && (
        <Dialog open={!!fileToDelete} onOpenChange={open => { if (!open) setFileToDelete(null) }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>¿Estás seguro?</DialogTitle>
              <DialogDescription>
                Esta acción no se puede deshacer. El clip será eliminado permanentemente.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setFileToDelete(null)}>
                Cancelar
              </Button>
              <Button
                variant="destructive"
                onClick={async () => {
                  if (!fileToDelete) return;
                  const result = await SupabaseStorageService.deleteFile(`PodcastFinal/${fileToDelete.name}`)
                  setFileToDelete(null);
                  if (result.success) {
                    setFiles((prev) => prev.filter((f) => f.name !== fileToDelete.name))
                  } else {
                    alert("No se pudo eliminar el clip: " + (result.error || "Error desconocido"))
                  }
                }}
              >
                Eliminar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
