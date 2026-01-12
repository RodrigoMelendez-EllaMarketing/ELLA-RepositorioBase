"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"

export default function VerifyEmailPage() {
  const [checking, setChecking] = useState(false)
  const [verified, setVerified] = useState(false)
  const [notVerified, setNotVerified] = useState(false)
  const router = useRouter()

  const checkVerification = async () => {
    setChecking(true)
    await supabase.auth.refreshSession()
    const { data } = await supabase.auth.getUser()
    if (!data.user) {
      setChecking(false)
      return
    }
    if (data.user.email_confirmed_at) {
      setVerified(true)
      setNotVerified(false)
      setTimeout(() => router.push("/"), 1500)
    } else {
      setVerified(false)
      setNotVerified(true)
    }
    setChecking(false)
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-2xl font-bold mb-4">Verifica tu correo electrónico</h1>
      <p className="mb-6">
        Se te ha enviado un correo electrónico para que confirmes tu cuenta. Por favor, revisa tu bandeja de entrada y haz clic en el enlace de verificación.
      </p>
      {verified ? (
        <p className="text-green-600 font-semibold">¡Correo verificado! Redirigiendo...</p>
      ) : (
        <>
          <Button onClick={checkVerification} disabled={checking}>
            {checking ? "Revisando..." : "¿Ya verifiqué mi correo? Revisar ahora"}
          </Button>
          {notVerified && (
            <p className="text-yellow-600 font-semibold mt-4">
              Aún no se ha verificado tu correo. Si no verificas, no podrás usar las herramientas esenciales.
            </p>
          )}
        </>
      )}
    </div>
  )
}
