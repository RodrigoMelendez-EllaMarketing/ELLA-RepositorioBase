"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Mic, Download, Calendar, Clock, Video, Trash } from "lucide-react"
import { useUserStore } from "@/lib/store/user-store"
import { SupabaseStorageService } from "@/lib/services/supabase-storage-service"
import Link from "next/link"
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription } from "@/components/ui/dialog"

interface PodcastFile {
  name: string;
  id?: string;
  created_at?: string;
  last_accessed_at?: string;
  updated_at?: string;
  metadata?: any;
}

export default function PodcastCompletoLibrary() {
  const { user } = useUserStore()
  const [files, setFiles] = useState<PodcastFile[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [fileToDelete, setFileToDelete] = useState<PodcastFile | null>(null)

  useEffect(() => {
    const fetchFiles = async () => {
      setLoading(true)
      if (!user?.id) {
        setFiles([])
        setLoading(false)
        return
      }
      const result = await SupabaseStorageService.listUserPodcastCompletoFiles(user.id)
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
          <h2 className="text-2xl font-bold">Podcast Completo subidos</h2>
          <p className="text-muted-foreground">
            {files.length} archivo{files.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Input
            placeholder="Buscar podcast..."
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
          <Mic className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No hay podcasts completos</h3>
          <p className="text-muted-foreground mb-4">
            {searchTerm
              ? "No se encontraron archivos que coincidan con tu búsqueda"
              : "Aún no has subido ningún podcast completo"}
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFiles.map((file) => {
            const publicUrl = SupabaseStorageService.getPublicUrl(`PodcastCompleto/${file.name}`)
            return (
              <Card key={file.name} className="group hover:shadow-lg transition-shadow">
                <div className="relative aspect-video bg-gray-100 rounded-t-lg overflow-hidden flex items-center justify-center">
                  <Mic className="h-16 w-16 text-green-600 opacity-60" />
                </div>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">{file.name.replace(/^.*?_/, "")}</CardTitle>
                      <CardDescription className="flex items-center gap-2 mt-1">
                        <Video className="h-4 w-4" />
                        <span>Podcast Completo</span>
                      </CardDescription>
                    </div>
                    {/* Botón de eliminar */}
                    <Button variant="ghost" size="sm" onClick={() => setFileToDelete(file)}>
                      <Trash className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="secondary" asChild className="mr-2">
                      <a
                        href={publicUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Mic className="h-4 w-4 mr-1" /> Ver
                      </a>
                    </Button>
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
                Esta acción no se puede deshacer. El archivo será eliminado permanentemente.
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
                  const result = await SupabaseStorageService.deleteFile(`PodcastCompleto/${fileToDelete.name}`)
                  setFileToDelete(null);
                  if (result.success) {
                    setFiles((prev) => prev.filter((f) => f.name !== fileToDelete.name))
                  } else {
                    alert("No se pudo eliminar el archivo: " + (result.error || "Error desconocido"))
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
