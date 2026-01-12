export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="h-12 w-12 rounded-full border-4 border-blue-600 border-t-transparent animate-spin mx-auto mb-4"></div>
        <p className="text-lg font-medium">Cargando biblioteca de videos...</p>
      </div>
    </div>
  )
}
