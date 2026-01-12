"use client"

import { useEffect, useState } from "react"
import { useToast } from "@/components/ui/use-toast"

interface VideoStatusCheckerProps {
  videoId: string
  onStatusChange?: (status: string, video: any) => void
  checkInterval?: number
}

export function VideoStatusChecker({ videoId, onStatusChange, checkInterval = 10000 }: VideoStatusCheckerProps) {
  const [isChecking, setIsChecking] = useState(false)
  const [lastStatus, setLastStatus] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    if (!videoId) return

    let intervalId: NodeJS.Timeout

    const checkVideoStatus = async () => {
      if (isChecking) return

      try {
        setIsChecking(true)
        console.log("Verificando estado del video:", videoId)

        const response = await fetch(`/api/videos/${videoId}/status`)
        const data = await response.json()

        if (data.success) {
          const currentStatus = data.video.status
          console.log("Estado actual:", currentStatus, "Estado anterior:", lastStatus)

          // Si el estado cambió de processing a ready
          if (lastStatus === "processing" && currentStatus === "ready") {
            console.log("¡Video completado!")

            toast({
              title: "¡Video listo!",
              description: "Tu video ha sido procesado exitosamente y está listo para descargar.",
              duration: 5000,
            })

            // Detener el polling cuando el video esté listo
            if (intervalId) {
              clearInterval(intervalId)
            }
          }

          // Actualizar el estado anterior
          if (currentStatus !== lastStatus) {
            setLastStatus(currentStatus)

            // Notificar al componente padre
            if (onStatusChange) {
              onStatusChange(currentStatus, data.video)
            }
          }

          // Si el video está listo, detener el polling
          if (currentStatus === "ready") {
            if (intervalId) {
              clearInterval(intervalId)
            }
          }
        } else {
          console.error("Error al verificar estado:", data.error)
        }
      } catch (error) {
        console.error("Error al verificar estado del video:", error)
      } finally {
        setIsChecking(false)
      }
    }

    // Verificar inmediatamente
    checkVideoStatus()

    // Configurar polling solo si el video no está listo
    intervalId = setInterval(checkVideoStatus, checkInterval)

    // Cleanup
    return () => {
      if (intervalId) {
        clearInterval(intervalId)
      }
    }
  }, [videoId, checkInterval, onStatusChange, lastStatus, isChecking, toast])

  return null // Este componente no renderiza nada visible
}
