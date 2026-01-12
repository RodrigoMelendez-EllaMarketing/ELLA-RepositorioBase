"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertCircle, CheckCircle, RefreshCw } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export function N8nWorkflowStatus() {
  const [status, setStatus] = useState<"loading" | "active" | "inactive" | "error">("loading")
  const [message, setMessage] = useState<string>("")
  const [isChecking, setIsChecking] = useState<boolean>(false)

  // Verificar el estado del workflow al cargar el componente
  useEffect(() => {
    checkWorkflowStatus()
  }, [])

  // Función para verificar el estado del workflow
  const checkWorkflowStatus = async () => {
    try {
      setIsChecking(true)

      // Llamar a la API para verificar el estado del workflow
      const response = await fetch("/api/n8n/status", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      })

      const data = await response.json()

      if (response.ok) {
        // Intentar hacer una llamada de prueba al webhook
        const testResponse = await fetch("/api/n8n/test", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: "Test workflow",
            topic: "Test",
            hook: "Test",
            format: "Test",
            duration: "60s",
            requestId: `test-${Date.now()}`,
          }),
        })

        const testData = await testResponse.json()

        if (testResponse.ok && testData.success) {
          setStatus("active")
          setMessage("El workflow de n8n está activo y funcionando correctamente.")
        } else {
          setStatus("inactive")
          setMessage("El workflow de n8n está configurado pero no está activo. Por favor, activa el workflow en n8n.")
        }
      } else {
        setStatus("error")
        setMessage(data.error || "No se pudo verificar el estado del workflow de n8n.")
      }
    } catch (error) {
      console.error("Error al verificar el estado del workflow:", error)
      setStatus("error")
      setMessage("Error al verificar el estado del workflow de n8n.")
    } finally {
      setIsChecking(false)
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Estado del Workflow de n8n</CardTitle>
        <CardDescription>Verifica si el workflow de generación de prompts está activo</CardDescription>
      </CardHeader>
      <CardContent>
        {status === "loading" ? (
          <div className="flex items-center justify-center p-4">
            <RefreshCw className="h-6 w-6 animate-spin text-gray-500" />
            <span className="ml-2">Verificando estado del workflow...</span>
          </div>
        ) : status === "active" ? (
          <Alert className="bg-green-50 border-green-200">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <AlertTitle>Workflow Activo</AlertTitle>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        ) : status === "inactive" ? (
          <Alert className="bg-yellow-50 border-yellow-200">
            <AlertCircle className="h-5 w-5 text-yellow-500" />
            <AlertTitle>Workflow Inactivo</AlertTitle>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        ) : (
          <Alert className="bg-red-50 border-red-200">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}
      </CardContent>
      <CardFooter>
        <Button onClick={checkWorkflowStatus} disabled={isChecking} className="w-full">
          {isChecking ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" /> Verificando...
            </>
          ) : (
            "Verificar Estado"
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}
