"use client"

import type React from "react"

import { SocialAuth } from "@/components/social-auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useUserStore } from "@/lib/store/user-store"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { useToast } from "@/components/ui/use-toast"
import { supabase } from "@/lib/supabase/client"

export default function SettingsPage() {
  const { isAuthenticated, user } = useUserStore()
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  // Redirigir si no está autenticado
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth")
    }
  }, [isAuthenticated, router])

  const handleAuthSuccess = (platform: string, token: string) => {
    // En una implementación real, guardaríamos el token en la base de datos
    console.log(`Autenticado con ${platform}, token: ${token}`)
    toast({
      title: "Conexión exitosa",
      description: `Te has conectado exitosamente con ${platform}.`,
    })
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Aquí iría la lógica para actualizar el perfil
      // Por ahora solo mostramos un mensaje
      toast({
        title: "Perfil actualizado",
        description: "Tu información de perfil ha sido actualizada correctamente.",
      })
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Hubo un problema al actualizar tu perfil.",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteUser = async () => {
    setDeleting(true)
    try {
      // Obtener el token de acceso de Supabase
      const { data } = await supabase.auth.getSession()
      const accessToken = data.session?.access_token

      const res = await fetch("/api/delete-user", {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${accessToken}`
        }
      })

      // Verificar si la respuesta es exitosa
      if (!res.ok) {
        let errorMessage = `Error ${res.status}`
        try {
          const errorData = await res.json()
          errorMessage = errorData?.error || errorMessage
        } catch {
          errorMessage = res.statusText || errorMessage
        }
        toast({
          variant: "destructive",
          title: "Error al eliminar usuario",
          description: errorMessage,
        })
        console.error("Error al eliminar usuario:", { status: res.status, statusText: res.statusText })
        return
      }

      const dataRes = await res.json()
      if (dataRes.success) {
        toast({
          title: "Usuario eliminado",
          description: "Tu cuenta ha sido eliminada exitosamente.",
        })
        useUserStore.getState().logout()
        setTimeout(() => router.push("/auth"), 1500)
      } else {
        toast({
          variant: "destructive",
          title: "Error al eliminar usuario",
          description: dataRes.message || "Error desconocido",
        })
      }
    } finally {
      setDeleting(false)
    }
  }

  // Obtener la primera letra del email del usuario
  const userInitial = user?.email ? user.email.charAt(0).toUpperCase() : "U"
  const userEmail = user?.email || "usuario@ejemplo.com"

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="container py-10">
      <h1 className="text-3xl font-bold mb-8 text-center">Configuración</h1>

      <Tabs defaultValue="account" className="max-w-2xl mx-auto">
        <TabsList className="mb-8 grid w-full grid-cols-2">
          <TabsTrigger value="account">Cuenta</TabsTrigger>
          <TabsTrigger value="connections">Conexiones</TabsTrigger>
        </TabsList>

        <TabsContent value="account">
          <Card className="shadow-lg">
            <CardHeader className="text-center pb-6">
              <CardTitle className="text-2xl">Información de cuenta</CardTitle>
              <CardDescription className="text-base">Actualiza la información de tu cuenta y cambia tu contraseña.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              {/* Avatar y información básica */}
              <div className="flex flex-col items-center space-y-4 text-center">
                <Avatar className="h-20 w-20">
                  <AvatarFallback className="text-2xl bg-pink-500 text-white">{userInitial}</AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-xl font-semibold">{userEmail}</h3>
                  <p className="text-sm text-muted-foreground">Usuario registrado</p>
                </div>
              </div>

              {/* Formulario de actualización */}
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="space-y-3">
                  <Label htmlFor="email" className="text-sm font-medium">Correo electrónico</Label>
                  <Input id="email" type="email" value={userEmail} disabled className="bg-muted" />
                  <p className="text-xs text-muted-foreground">
                    El correo electrónico no se puede cambiar por el momento.
                  </p>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="username" className="text-sm font-medium">Nombre de usuario (opcional)</Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="Ingresa tu nombre de usuario"
                    defaultValue={user?.username || ""}
                  />
                </div>

                <div className="space-y-4 pt-4">
                  <Button type="submit" disabled={loading} className="w-full bg-pink-500 hover:bg-pink-600 text-white">
                    {loading ? "Actualizando..." : "Actualizar perfil"}
                  </Button>
                  <Button 
                    variant="destructive" 
                    disabled={deleting} 
                    onClick={() => setShowDeleteDialog(true)}
                    className="w-full"
                  >
                    {deleting ? "Eliminando..." : "Borrar usuario"}
                  </Button>
                </div>
                {showDeleteDialog && (
                  <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-40">
                    <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full">
                      <h2 className="text-lg font-bold mb-2 text-black">¿Estás seguro?</h2>
                      <p className="mb-4 text-black">
                        Esta acción es <span className="font-semibold text-red-600">irreversible</span> y eliminará tu
                        cuenta permanentemente.
                      </p>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setShowDeleteDialog(false)} disabled={deleting}>
                          Cancelar
                        </Button>
                        <Button variant="destructive" onClick={handleDeleteUser} disabled={deleting}>
                          Sí, borrar
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="connections">
          <div className="grid gap-6 md:grid-cols-2">
            <SocialAuth onSuccess={handleAuthSuccess} />

            <Card>
              <CardHeader>
                <CardTitle>API Keys</CardTitle>
                <CardDescription>Gestiona tus claves de API para integración con servicios externos.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium mb-2">API Key para TikTok</h3>
                    <p className="text-sm text-muted-foreground">
                      Conecta tu cuenta de desarrollador de TikTok para acceder a la API.
                    </p>
                  </div>
                  <div>
                    <h3 className="font-medium mb-2">API Key para Instagram</h3>
                    <p className="text-sm text-muted-foreground">
                      Conecta tu cuenta de desarrollador de Meta para acceder a la API de Instagram.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
