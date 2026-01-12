"use client"

import { useState, useEffect, useCallback } from "react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useUserStore } from "@/lib/store/user-store"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useToast } from "./ui/use-toast"
import { Film, Library, User, Home, LogOut, Settings, ChevronDown, BookOpen } from "lucide-react"

export function UserNav() {
  const { user, isAuthenticated, logout } = useUserStore()
  const { toast } = useToast()
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Función para manejar el cierre de sesión
  const handleLogout = useCallback(async () => {
    try {
      setIsDropdownOpen(false)
      await logout()
      toast({
        title: "Sesión cerrada",
        description: "Has cerrado sesión correctamente.",
      })
      router.push("/")
    } catch (error) {
      console.error("Error al cerrar sesión:", error)
      toast({
        variant: "destructive",
        title: "Error",
        description: "Hubo un problema al cerrar sesión.",
      })
    }
  }, [logout, toast, router])

  // Función para manejar la navegación
  const handleNavigation = useCallback(
    (path: string) => {
      setIsDropdownOpen(false)
      router.push(path)
    },
    [router],
  )

  // No renderizar hasta que esté montado para evitar hidratación
  if (!mounted) {
    return (
      <div className="flex items-center gap-2">
        <div className="h-10 w-20 bg-slate-200 animate-pulse rounded"></div>
      </div>
    )
  }

  // Si no está autenticado, mostrar botón de inicio de sesión
  if (!isAuthenticated) {
    return (
      <Link href="/auth">
        <Button variant="outline">Iniciar sesión</Button>
      </Link>
    )
  }

  // Obtener la primera letra del nombre de usuario o un valor predeterminado
  const userInitial = user?.email ? user.email.charAt(0).toUpperCase() : "U"
  const userName = user?.email || "usuario@ejemplo.com"

  return (
    <div className="flex items-center gap-2">
      {/* Botón para ir a la biblioteca de videos */}
      <Link href="/dashboard-client">
        <Button variant="outline" size="icon" className="rounded-full bg-transparent" title="Mi biblioteca de videos">
          <Library className="h-5 w-5" />
          <span className="sr-only">Mi biblioteca de videos</span>
        </Button>
      </Link>

      {/* Menú desplegable del usuario */}
      <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="relative h-10 w-10 rounded-full border-2 border-transparent hover:border-fuchsia-200 focus:border-fuchsia-500 focus:ring-2 focus:ring-fuchsia-500 focus:ring-offset-2 transition-all duration-200"
            aria-label="Menú de usuario"
            aria-expanded={isDropdownOpen}
            aria-haspopup="true"
          >
            <Avatar className="h-8 w-8">
              <AvatarFallback className="bg-gradient-to-br from-fuchsia-500 to-fuchsia-600 text-white font-semibold text-sm">
                {userInitial}
              </AvatarFallback>
            </Avatar>
            <ChevronDown
              className={`absolute -bottom-1 -right-1 h-3 w-3 text-fuchsia-600 transition-transform duration-200 ${
                isDropdownOpen ? "rotate-180" : ""
              }`}
            />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="w-64 p-2" align="end" forceMount sideOffset={8} alignOffset={-4}>
          <DropdownMenuLabel className="font-normal p-3 bg-slate-50 rounded-lg mb-2">
            <div className="flex flex-col space-y-1">
              <p className="text-sm font-semibold leading-none text-slate-900">{userName}</p>
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator className="my-2" />

          <DropdownMenuItem
            className="cursor-pointer flex items-center p-3 rounded-lg hover:bg-slate-100 transition-colors duration-150"
            onClick={() => handleNavigation("/")}
          >
            <Home className="mr-3 h-4 w-4 text-slate-600" />
            <span className="text-sm font-medium">Inicio</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            className="cursor-pointer flex items-center p-3 rounded-lg hover:bg-slate-100 transition-colors duration-150"
            onClick={() => handleNavigation("/profile")}
          >
            <User className="mr-3 h-4 w-4 text-slate-600" />
            <span className="text-sm font-medium">Mi perfil</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            className="cursor-pointer flex items-center p-3 rounded-lg hover:bg-slate-100 transition-colors duration-150"
            onClick={() => handleNavigation("/dashboard-client")}
          >
            <Library className="mr-3 h-4 w-4 text-slate-600" />
            <span className="text-sm font-medium">Mi biblioteca</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            className="cursor-pointer flex items-center p-3 rounded-lg hover:bg-slate-100 transition-colors duration-150"
            onClick={() => handleNavigation("/video-selection")}
          >
            <Film className="mr-3 h-4 w-4 text-slate-600" />
            <span className="text-sm font-medium">Crear video</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            className="cursor-pointer flex items-center p-3 rounded-lg hover:bg-slate-100 transition-colors duration-150"
            onClick={() => handleNavigation("/settings")}
          >
            <Settings className="mr-3 h-4 w-4 text-slate-600" />
            <span className="text-sm font-medium">Configuración</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            className="cursor-pointer flex items-center p-3 rounded-lg hover:bg-slate-100 transition-colors duration-150"
            onClick={() => handleNavigation("/manual-usuario")}
          >
            <BookOpen className="mr-3 h-4 w-4 text-slate-600" />
            <span className="text-sm font-medium">Manual de usuario</span>
          </DropdownMenuItem>

          <DropdownMenuSeparator className="my-2" />

          <DropdownMenuItem
            onClick={handleLogout}
            className="cursor-pointer flex items-center p-3 rounded-lg hover:bg-red-50 focus:bg-red-50 text-red-600 transition-colors duration-150"
          >
            <LogOut className="mr-3 h-4 w-4" />
            <span className="text-sm font-medium">Cerrar sesión</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
