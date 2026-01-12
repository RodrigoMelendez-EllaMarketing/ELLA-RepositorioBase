import type { Metadata } from "next"
import N8nConnectionChecker from "@/components/n8n-connection-checker"

export const metadata: Metadata = {
  title: "Verificar Conexión con n8n",
  description: "Verifica si la aplicación puede conectarse con el servicio n8n",
}

export default function N8nConnectionPage() {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-2xl font-bold mb-6 text-center">Verificar Conexión con n8n</h1>

      <div className="max-w-md mx-auto">
        <N8nConnectionChecker />
      </div>

      <div className="mt-8 max-w-md mx-auto">
        <h2 className="text-xl font-semibold mb-4">Información de Configuración</h2>

        <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
          <p className="mb-2">
            <strong>URL del Webhook:</strong> https://proyectoaiella.app.n8n.cloud/webhook/Generar-prompt
          </p>

          <p className="mb-4">
            <strong>Estado del Workflow:</strong> El workflow debe estar activo en n8n para que funcione correctamente.
          </p>

          <h3 className="text-lg font-medium mb-2">Solución de Problemas</h3>

          <ul className="list-disc pl-5 space-y-2">
            <li>Verifica que el workflow "Generar-prompt" esté activo en n8n</li>
            <li>Asegúrate de que la URL del webhook sea correcta</li>
            <li>Comprueba que las variables de entorno estén configuradas correctamente</li>
            <li>Si el problema persiste, revisa los logs de diagnóstico</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
