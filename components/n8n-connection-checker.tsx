"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { CheckCircle, XCircle, RefreshCw, AlertTriangle } from "lucide-react"

export default function N8nConnectionChecker() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [message, setMessage] = useState<string>("")
  const [details, setDetails] = useState<any>(null)
  const [lastChecked, setLastChecked] = useState<string>("")

  // Verificar la conexión al cargar el componente
  useEffect(() => {
    checkConnection()
  }, [])

  // Función para verificar la conexión con n8n
  const checkConnection = async () => {
    try {
      setStatus("loading")

      const response = await fetch("/api/n8n/check-connection")
      const data = await response.json()

      if (data.success) {
        setStatus("success")
      } else {
        setStatus("error")
      }

      setMessage(data.message)
      setDetails(data.details)
      setLastChecked(new Date().toLocaleString())
    } catch (error) {
      setStatus("error")
      setMessage("Error inesperado al verificar la conexión")
      setDetails({ error: error.message })
      setLastChecked(new Date().toLocaleString())
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Estado de Conexión con n8n
          {status === "loading" && <RefreshCw className="animate-spin h-5 w-5" />}
          {status === "success" && <CheckCircle className="text-green-500 h-5 w-5" />}
          {status === "error" && <XCircle className="text-red-500 h-5 w-5" />}
        </CardTitle>
        <CardDescription>Verifica si la aplicación puede conectarse con el servicio n8n</CardDescription>
      </CardHeader>

      <CardContent>
        {status === "idle" && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Verificación pendiente</AlertTitle>
            <AlertDescription>Haz clic en el botón para verificar la conexión con n8n</AlertDescription>
          </Alert>
        )}

        {status === "loading" && (
          <Alert>
            <RefreshCw className="animate-spin h-4 w-4" />
            <AlertTitle>Verificando conexión...</AlertTitle>
            <AlertDescription>Espera mientras verificamos la conexión con n8n</AlertDescription>
          </Alert>
        )}

        {status === "success" && (
          <Alert className="bg-green-50 border-green-200">
            <CheckCircle className="text-green-500 h-4 w-4" />
            <AlertTitle className="text-green-700">Conexión exitosa</AlertTitle>
            <AlertDescription className="text-green-600">{message}</AlertDescription>
          </Alert>
        )}

        {status === "error" && (
          <Alert className="bg-red-50 border-red-200">
            <XCircle className="text-red-500 h-4 w-4" />
            <AlertTitle className="text-red-700">Error de conexión</AlertTitle>
            <AlertDescription className="text-red-600">
              {message}
              {details && (
                <div className="mt-2 text-xs bg-red-100 p-2 rounded">
                  <pre className="whitespace-pre-wrap">{JSON.stringify(details, null, 2)}</pre>
                </div>
              )}
            </AlertDescription>
          </Alert>
        )}

        {lastChecked && <p className="text-xs text-gray-500 mt-4">Última verificación: {lastChecked}</p>}
      </CardContent>

      <CardFooter>
        <Button onClick={checkConnection} disabled={status === "loading"} className="w-full">
          {status === "loading" ? (
            <>
              <RefreshCw className="animate-spin mr-2 h-4 w-4" />
              Verificando...
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-4 w-4" />
              Verificar conexión
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}
