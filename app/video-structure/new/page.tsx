import { createServerSupabaseClient } from "@/lib/supabase/server"
import { VideoStructureEditor } from "@/components/video-structure-editor"
import { redirect } from "next/navigation"

export default async function NewVideoStructurePage({ searchParams }: { searchParams: { originalVideoId?: string } }) {
  const supabase = createServerSupabaseClient()

  // Check authentication
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    redirect("/auth")
  }

  return (
    <div className="container py-10">
      <h1 className="text-3xl font-bold mb-6">Nueva Estructura de Video</h1>
      <VideoStructureEditor originalVideoId={searchParams.originalVideoId} />
    </div>
  )
}
