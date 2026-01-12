"use client"

import { useState, useEffect, type MouseEvent, type KeyboardEvent } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { ChevronLeft, Newspaper, Globe, Clock, TrendingUp, Settings, Zap, Search, RefreshCcw, Info } from "lucide-react"
import { useRouter } from "next/navigation"
import { useUserStore } from "@/lib/store/user-store"
import { toast } from "sonner"
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip"
import { supabase } from "@/lib/supabase/client"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

const WORKFLOW_MAX_WAIT_MS = 5 * 60 * 1000
const NEWS_WEBHOOK_URL =
  process.env.NEXT_PUBLIC_N8N_NEWS_WEBHOOK_URL ?? "https://proyectoaiella.app.n8n.cloud/webhook/Noticias_Interfaz"

type NewsItem = {
  title: string
  snippet: string
  image?: string | null
  url: string
  sourceName?: string | null
  date?: string | null
}
function NewsPanel() {
  const router = useRouter()
  const { user } = useUserStore();
  
  // Estados de datos
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // NUEVO: Estado para la barra de búsqueda
  const [searchQuery, setSearchQuery] = useState(""); 
  
  // Estado para el país seleccionado
  const [selectedCountry, setSelectedCountry] = useState("mx");
  
  // Lista de países disponibles
  const countries = [
    { country_code: "mx", country_name: "México" },
    { country_code: "es", country_name: "España" },
    { country_code: "ar", country_name: "Argentina" },
    { country_code: "co", country_name: "Colombia" },
    { country_code: "cl", country_name: "Chile" },
    { country_code: "pe", country_name: "Perú" },
    { country_code: "ve", country_name: "Venezuela" },
    { country_code: "ec", country_name: "Ecuador" },
    { country_code: "us", country_name: "Estados Unidos" },
    { country_code: "uk", country_name: "Reino Unido" },
    { country_code: "ca", country_name: "Canadá" },
    { country_code: "br", country_name: "Brasil" },
    { country_code: "fr", country_name: "Francia" },
    { country_code: "de", country_name: "Alemania" },
    { country_code: "it", country_name: "Italia" },
    { country_code: "pt", country_name: "Portugal" },
    { country_code: "in", country_name: "India" },
    { country_code: "jp", country_name: "Japón" },
    { country_code: "ru", country_name: "Rusia" },
  ];

  // Estados de la interfaz y modales
  const [sendingUrl, setSendingUrl] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<NewsItem | null>(null);
  const [articleContent, setArticleContent] = useState<string>("");
  const [articleLoadError, setArticleLoadError] = useState(false);
  const [loadingContent, setLoadingContent] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // Inputs del formulario modal
  const [tema_nota, setTemaNota] = useState("");
  const [cta, setCta] = useState("");
  const [hashtags_forzados, setHashtagsForzados] = useState("");
  const [opinion, setOpinion] = useState("");
  
  // Estados de carga y resultados
  const [isCreatingNote, setIsCreatingNote] = useState(false);
  const [isAwaitingWorkflow, setIsAwaitingWorkflow] = useState(false);
  const [resultData, setResultData] = useState<any[]>([]);
  const [resultsModalOpen, setResultsModalOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<any | null>(null);
  const [isConfirmingNote, setIsConfirmingNote] = useState(false);

  // --- FUNCIÓN: Cargar noticias con filtro ---
  const fetchNews = (query?: string, country?: string) => {
    setLoading(true);
    setError("");
    const countryParam = country || selectedCountry;
    const endpoint = query 
      ? `/api/news?q=${encodeURIComponent(query)}&gl=${countryParam}`
      : `/api/news?gl=${countryParam}`;

    fetch(endpoint)
      .then(res => res.json())
      .then(data => {
        setNews((data.items as NewsItem[]) || []);
        setLoading(false);
      })
      .catch(() => {
        setError("No se pudieron cargar las noticias. Intenta de nuevo.");
        setLoading(false);
      });
  };

  // Cargar noticias al montar el componente
  useEffect(() => {
    fetchNews(undefined, selectedCountry);
  }, []);

  // Manejadores de búsqueda
  const handleSearch = () => {
    fetchNews(searchQuery, selectedCountry);
  };
  
  // Manejador cuando cambia el país
  const handleCountryChange = (countryCode: string) => {
    setSelectedCountry(countryCode);
    fetchNews(searchQuery || undefined, countryCode);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handleSendToWebhook = async (event: MouseEvent<HTMLButtonElement>, item: NewsItem) => {
    event.preventDefault();
    event.stopPropagation();
    setSendingUrl(item.url);
    try {
      const response = await fetch(NEWS_WEBHOOK_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: item.url,
          title: item.title,
          sourceName: item.sourceName,
          date: item.date,
        }),
      });

      if (!response.ok) {
        throw new Error("No se pudo enviar la noticia al webhook");
      }

      toast.success("Noticia enviada correctamente a n8n");
    } catch (err) {
      console.error("Webhook error:", err);
      toast.error("Hubo un problema enviando la noticia");
    } finally {
      setSendingUrl(null);
    }
  };

  const handleReadMore = async (event: MouseEvent<HTMLAnchorElement>, item: NewsItem) => {
    event.preventDefault();
    setSelectedArticle(item);
    setIsDialogOpen(true);
    setArticleContent("");
    setArticleLoadError(false);
    setLoadingContent(true);
    // Limpiar los campos del formulario al abrir un nuevo modal
    setTemaNota("");
    setCta("");
    setHashtagsForzados("");
    setOpinion("");

    try {
      const response = await fetch(`/api/news/article?url=${encodeURIComponent(item.url)}`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "No se pudo cargar el contenido");
      }

      setArticleContent(data.content || "No se pudo extraer el contenido de la noticia.");
      setArticleLoadError(false);
    } catch (err) {
      console.error("Error loading article:", err);
      setArticleContent("Error al cargar el contenido de la noticia. Por favor, intenta abrir el enlace directamente.");
    } finally {
      setLoadingContent(false);
    }
  };

  const handleCreateNote = async () => {
    if (!selectedArticle) return;
    if (!user) {
      toast.error("Debes iniciar sesión para crear una nota");
      return;
    }

    setIsCreatingNote(true);
    setIsAwaitingWorkflow(true);
    try {
      // Obtener token de sesión para autorización
      const session = await supabase.auth.getSession();
      const token = session?.data?.session?.access_token;

      // Crear video_id primero
      let videoId: string | undefined;
      try {
        const resVideo = await fetch("/api/create-news-automation", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({}),
        });
        const dataVideo = await resVideo.json();
        if (resVideo.ok && dataVideo.success) {
          videoId = dataVideo.videoId;
        }
      } catch (videoError) {
        console.warn("Error creating video, continuing without video_id:", videoError);
      }

      // Crear en video_noticias_options si tenemos videoId
      if (videoId) {
        try {
          const resOptions = await fetch("/api/create-news-automation", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({
              video_id: videoId,
              tema_nota: tema_nota || "Noticia",
              formato_salida: "web_article", // Valor por defecto
              tono: "informativo", // Valor por defecto
              emocion_predominante: "curiosidad", // Valor por defecto
              enfoque_editorial: "neutral", // Valor por defecto
              audiencia: "general", // Valor por defecto
              longitud_nota: "medio", // Valor por defecto
              cta: cta || undefined,
              hashtags_forzados: hashtags_forzados || undefined,
              idioma: "es", // Valor por defecto
              revision_humana: false, // Valor por defecto
              opinion: opinion || undefined,
            }),
          });
          const dataOptions = await resOptions.json();
          if (!resOptions.ok || !dataOptions.success) {
            console.warn("Error creating video_noticias_options:", dataOptions.error);
          }
        } catch (optionsError) {
          console.warn("Error creating video_noticias_options, continuing:", optionsError);
        }
      }

      // Enviar al webhook con todos los datos
      const abortController = typeof window !== "undefined" ? new AbortController() : undefined;
      const timeoutId = abortController ? window.setTimeout(() => abortController.abort(), WORKFLOW_MAX_WAIT_MS) : undefined;

      const response = await fetch("/api/n8n/news-link", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: selectedArticle.url,
          title: selectedArticle.title,
          sourceName: selectedArticle.sourceName,
          date: selectedArticle.date,
          tema_nota: tema_nota || undefined,
          cta: cta || undefined,
          hashtags_forzados: hashtags_forzados || undefined,
          opinion: opinion || undefined,
          user_id: user.id,
          video_id: videoId || undefined,
        }),
        signal: abortController?.signal,
      });

      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }

      if (!response.ok) {
        throw new Error("No se pudo crear la nota");
      }

      const resultJson = await response.json();
      const payloadArray = Array.isArray(resultJson.data)
        ? resultJson.data
        : resultJson.data
        ? [resultJson.data]
        : [];

      if (payloadArray.length) {
        setResultData(payloadArray);
        const firstResult = payloadArray[0];
        const firstVariantKey = firstResult?.variantes_redaccion
          ? Object.keys(firstResult.variantes_redaccion)[0] ?? null
          : null;
        setSelectedVariant(firstVariantKey);
        const prompts = firstResult?.imagenes?.prompts_falai ?? [];
        setSelectedPromptId(prompts.length > 0 ? "0" : null);
        // Inicializar con la primera imagen si existe
        const images = firstResult?.images_results ?? [];
        setSelectedImage(images[0] ?? null);
        setResultsModalOpen(true);
      } else {
        toast.message("Nota creada, pero no se recibieron resultados adicionales");
      }

      toast.success("Nota creada y enviada correctamente a n8n");
      // Cerrar el modal después de crear la nota
      setIsDialogOpen(false);
      // Limpiar los campos
      setTemaNota("");
      setCta("");
      setHashtagsForzados("");
      setOpinion("");
    } catch (err) {
      console.error("Error creating note:", err);
      if (err instanceof DOMException && err.name === "AbortError") {
        toast.error("n8n tardó más de 5 minutos en responder. Intenta nuevamente.");
      } else {
        toast.error("Hubo un problema al crear la nota");
      }
    } finally {
      setIsCreatingNote(false);
      setIsAwaitingWorkflow(false);
    }
  };

  const handleConfirmVariant = async () => {
    if (!resultData.length) {
      toast.error("No hay datos de la nota para confirmar");
      return;
    }
    if (!selectedVariant) {
      toast.error("Selecciona una variante de redacción");
      return;
    }
    if (!selectedImage) {
      toast.error("Selecciona una imagen");
      return;
    }

    const firstResult = resultData[0];
    const variantData = firstResult?.variantes_redaccion?.[selectedVariant];
    const prompts = firstResult?.imagenes?.prompts_falai ?? [];
    const promptIndex = selectedPromptId ? parseInt(selectedPromptId, 10) : 0;
    const promptData = prompts[promptIndex] ?? null;

    setIsConfirmingNote(true);
    try {
      const response = await fetch("/api/n8n/news-confirmation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...firstResult,
          selected_variant_key: selectedVariant,
          selected_variant: variantData,
          selected_prompt: promptData,
          selected_image: {
            title: selectedImage.title || "",
            url: selectedImage.original || selectedImage.thumbnail || "",
            thumbnail: selectedImage.thumbnail || "",
            source: selectedImage.source || "",
          },
        }),
      });

      const responseData = await response.json();

      if (!response.ok || !responseData.success) {
        throw new Error(responseData.error || "No se pudo confirmar la nota");
      }

      toast.success("Nota creada exitosamente");
      setResultsModalOpen(false);
      router.push("/dashboard-client");
    } catch (err) {
      console.error("Error confirming note:", err);
      toast.error("Hubo un problema al confirmar la nota");
    } finally {
      setIsConfirmingNote(false);
    }
  };
  return (
    <>
      {/* --- ZONA DE BÚSQUEDA Y REFRESH --- */}
      <div className="flex flex-col gap-3 mb-8 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-800">
        {/* --- FILA SUPERIOR: BUSCADOR + CONTROLES --- */}
        <div className="flex flex-col md:flex-row gap-4 w-full">
          {/* 1. INPUT DE BÚSQUEDA (Lado Izquierdo) */}
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            <Input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Buscar noticias (ej: IA, Economía, Deportes)..."
              className="pl-10 h-11 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 w-full"
            />
          </div>

          {/* 2. CONTROLES (Lado Derecho: Select + Botones) */}
          {/* shrink-0 evita que los botones se aplasten */}
          <div className="flex gap-2 w-full md:w-auto shrink-0">
            
            {/* Selector de País */}
            <Select value={selectedCountry} onValueChange={handleCountryChange}>
              <SelectTrigger className="w-full md:w-[180px] h-11 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700">
                <SelectValue placeholder="Seleccionar país" />
              </SelectTrigger>
              <SelectContent>
                {countries.map((country) => (
                  <SelectItem key={country.country_code} value={country.country_code}>
                    {country.country_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Botón Buscar */}
            <Button 
              onClick={handleSearch} 
              className="h-11 px-6 bg-blue-600 hover:bg-blue-700 text-white font-medium flex-1 md:flex-none"
            >
              Buscar
            </Button>

            {/* Botón Recargar */}
            <Button 
              variant="outline" 
              onClick={() => { setSearchQuery(""); fetchNews("", selectedCountry); }}
              className="h-11 w-11 p-0 border-gray-200 dark:border-gray-700 flex-none"
              title="Recargar noticias recientes"
            >
              <RefreshCcw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </Button>

          </div>
        </div>

        {/* --- FILA INFERIOR: TIP DE AYUDA --- */}
        {/* Al estar fuera de la fila de arriba, no afecta la alineación de los botones */}
        <div className="flex items-center gap-2 pl-1">
          <Globe className="h-3 w-3 text-pink-500 shrink-0" />
          <p className="text-xs text-gray-500 dark:text-gray-400">
            <span className="font-medium text-gray-700 dark:text-gray-300">Tip:</span> 
            &nbsp;Si buscas noticias internacionales, obtendrás más resultados escribiendo en inglés.
          </p>
        </div>

      </div>

      {/* --- LISTADO DE NOTICIAS --- */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
          <p className="text-muted-foreground animate-pulse">Cargando noticias...</p>
        </div>
      ) : error ? (
        <div className="text-center text-red-500 py-8">
          <p>{error}</p>
          <Button variant="link" onClick={() => fetchNews(searchQuery)}>Intentar de nuevo</Button>
        </div>
      ) : !news.length ? (
        <div className="text-center py-12 text-muted-foreground">No se encontraron noticias para tu búsqueda.</div>
      ) : (
        <div className="space-y-4">
          {news.map((item, idx) => (
            <article
              key={idx}
              className="group block hover:shadow-lg transition-all duration-300 rounded-xl border bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 overflow-hidden"
            >
              <div className="flex flex-col sm:flex-row gap-4 p-4">
                {item.image && (
                  <div className="w-full sm:w-32 h-48 sm:h-24 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100 dark:bg-gray-800">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      loading="lazy"
                    />
                  </div>
                )}
                <div className="flex flex-col justify-between flex-grow min-w-0">
                  <div>
                    <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
                      <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full font-medium">
                        {item.sourceName}
                      </span>
                      <span>• {item.date}</span>
                    </div>
                    <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100 mb-2 line-clamp-2 group-hover:text-blue-600">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                      {item.snippet}
                    </p>
                  </div>
                  <div className="flex items-center justify-end">
                    <a
                      href={item.url}
                      onClick={(event) => handleReadMore(event, item)}
                      className="inline-flex items-center text-sm font-medium text-blue-600 hover:underline"
                    >
                      Analizar y crear nota <ChevronLeft className="h-4 w-4 ml-1 rotate-180" />
                    </a>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <TooltipProvider>
            <DialogHeader>
              <DialogTitle className="text-xl font-bold">
                {selectedArticle?.title}
              </DialogTitle>
              {selectedArticle && (
                <DialogDescription className="text-sm text-gray-600">
                  {selectedArticle.sourceName && (
                    <span className="font-medium">{selectedArticle.sourceName}</span>
                  )}
                  {selectedArticle.date && (
                    <span className="ml-2">· {selectedArticle.date}</span>
                  )}
                  {selectedArticle.url && (
                    <a
                      href={selectedArticle.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-2 text-blue-600 hover:underline"
                    >
                      Ver original
                    </a>
                  )}
                </DialogDescription>
              )}
            </DialogHeader>
            <div className="mt-4 space-y-6">
              {/* Contenido de la noticia */}
              <div>
                {loadingContent ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-3 text-gray-600">Cargando contenido...</span>
                  </div>
                ) : (
                  <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                    {articleContent || "No hay contenido disponible."}
                    {articleLoadError && selectedArticle?.url && (
                      <div className="mt-4">
                        <a
                          href={selectedArticle.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-sm font-semibold text-pink-600 hover:text-pink-500"
                        >
                          Ver original
                        </a>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Formulario para crear nota */}
              <div className="border-t pt-4 space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Crear Nota</h3>
                
                {/* Tema de la nota */}
                <div>
                  <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                    Tema de la nota
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="cursor-pointer text-blue-500 dark:text-blue-400"><Info size={16} /></span>
                      </TooltipTrigger>
                      <TooltipContent className="dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700">
                        Describe el tema principal sobre el que quieres que se genere la noticia.
                      </TooltipContent>
                    </Tooltip>
                  </Label>
                  <Input 
                    value={tema_nota} 
                    onChange={e => setTemaNota(e.target.value)} 
                    className="dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200" 
                    placeholder="Ej: Tecnología, Deportes, Política, Economía, etc." 
                  />
                </div>

                {/* CTA */}
                <div>
                  <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                    CTA (Llamado a la acción)
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="cursor-pointer text-blue-500 dark:text-blue-400"><Info size={16} /></span>
                      </TooltipTrigger>
                      <TooltipContent className="dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700">
                        Frase para incentivar interacción. ¿Tú qué opinas?
                      </TooltipContent>
                    </Tooltip>
                  </Label>
                  <Input 
                    value={cta} 
                    onChange={e => setCta(e.target.value)} 
                    className="dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200" 
                    placeholder="Ej: ¿Tú qué opinas?" 
                  />
                </div>

                {/* Hashtags forzados */}
                <div>
                  <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-1">
                    Hashtags forzados
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="cursor-pointer text-blue-500 dark:text-blue-400"><Info size={16} /></span>
                      </TooltipTrigger>
                      <TooltipContent className="dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700">
                        Hashtags que deben incluirse sí o sí (3–7 máx).
                      </TooltipContent>
                    </Tooltip>
                  </Label>
                  <Input 
                    value={hashtags_forzados} 
                    onChange={e => setHashtagsForzados(e.target.value)} 
                    className="dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200" 
                    placeholder="Ej: #noticias,#actualidad,#trending" 
                  />
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">Separado por comas. 3–7 máx.</p>
                </div>

                {/* Opinion */}
                <div>
                  <Label className="text-base font-semibold text-gray-900 dark:text-white">
                    Opinion
                  </Label>
                  <Textarea 
                    value={opinion} 
                    onChange={e => setOpinion(e.target.value)} 
                    className="dark:bg-gray-900 dark:border-gray-700 dark:text-gray-200" 
                    placeholder="Escribe tu opinión sobre la noticia..." 
                    rows={4}
                  />
                </div>

                {/* Botón Crear Nota */}
                <div className="flex justify-end pt-2">
                  <Button
                    onClick={handleCreateNote}
                    disabled={isCreatingNote}
                    size="lg"
                    className="text-base font-medium"
                  >
                    {isCreatingNote ? "Creando..." : "Crear Nota"}
                  </Button>
                </div>
              </div>
            </div>
          </TooltipProvider>
        </DialogContent>
      </Dialog>

      <Dialog
        open={resultsModalOpen}
        onOpenChange={(open) => {
          setResultsModalOpen(open);
          if (!open) {
            setResultData([]);
            setSelectedVariant(null);
            setSelectedPromptId(null);
            setSelectedImage(null);
            setIsConfirmingNote(false);
          }
        }}
      >
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Resultados generados por n8n</DialogTitle>
            {resultData[0]?.meta?.titulo_sugerido && (
              <DialogDescription>{resultData[0].meta.titulo_sugerido}</DialogDescription>
            )}
          </DialogHeader>

          <div className="space-y-6">
            <section className="rounded-lg border p-4 space-y-2">
              <h3 className="font-semibold text-base text-gray-900 dark:text-white">Información meta</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                <span className="font-medium">Título original:</span> {resultData[0]?.meta?.titulo_original ?? "—"}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                <span className="font-medium">Tema:</span> {resultData[0]?.meta?.tema ?? "—"}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                <span className="font-medium">Categoría:</span> {resultData[0]?.meta?.categoria ?? "—"}
              </p>
              {Array.isArray(resultData[0]?.meta?.tags) && resultData[0]?.meta?.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {resultData[0].meta.tags.map((tag: string) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-semibold text-base text-gray-900 dark:text-white">Variantes de redacción</h3>
                <p className="text-sm text-muted-foreground">Selecciona una variante para visualizarla</p>
              </div>
              <RadioGroup value={selectedVariant ?? ""} onValueChange={setSelectedVariant} className="space-y-3">
                {Object.entries(resultData[0]?.variantes_redaccion ?? {}).map(([key, value]: [string, any]) => (
                  <div key={key} className="flex items-start gap-3 rounded-lg border p-3">
                    <RadioGroupItem value={key} id={`variant-${key}`} className="mt-1" />
                    <div>
                      <Label htmlFor={`variant-${key}`} className="font-semibold capitalize">
                        {key.replace(/_/g, " ")}
                      </Label>
                      {value?.titulo && (
                        <p className="text-sm text-gray-600 dark:text-gray-300">{value.titulo}</p>
                      )}
                    </div>
                  </div>
                ))}
              </RadioGroup>

              <div className="rounded-lg border bg-muted/30 p-4 space-y-3">
                {selectedVariant ? (
                  (() => {
                    const variantData = resultData[0]?.variantes_redaccion?.[selectedVariant];
                    if (!variantData) {
                      return <p className="text-sm text-muted-foreground">Selecciona una variante para verla.</p>;
                    }
                    if (variantData?.preguntas_respuestas) {
                      return (
                        <div className="space-y-3">
                          {variantData?.titulo && (
                            <h4 className="font-semibold text-gray-900 dark:text-white">{variantData.titulo}</h4>
                          )}
                          {Array.isArray(variantData.preguntas_respuestas) &&
                            variantData.preguntas_respuestas.map((item: any, idx: number) => (
                              <div key={idx} className="space-y-1">
                                <p className="font-medium text-sm">{item.pregunta}</p>
                                <p className="text-sm text-gray-700 dark:text-gray-300">{item.respuesta}</p>
                              </div>
                            ))}
                        </div>
                      );
                    }
                    return (
                      <div className="space-y-2">
                        {variantData?.titulo && (
                          <h4 className="font-semibold text-gray-900 dark:text-white">{variantData.titulo}</h4>
                        )}
                        {variantData?.entradilla && (
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                            {variantData.entradilla}
                          </p>
                        )}
                        {variantData?.cuerpo && (
                          <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">
                            {variantData.cuerpo}
                          </p>
                        )}
                      </div>
                    );
                  })()
                ) : (
                  <p className="text-sm text-muted-foreground">Selecciona una variante para verla.</p>
                )}
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-semibold text-base text-gray-900 dark:text-white">Prompts FalAI</h3>
                <p className="text-sm text-muted-foreground">Selecciona el prompt a utilizar</p>
              </div>
              <RadioGroup
                value={selectedPromptId ?? ""}
                onValueChange={setSelectedPromptId}
                className="space-y-3"
              >
                {(resultData[0]?.imagenes?.prompts_falai ?? []).map((prompt: any, index: number) => (
                  <div key={index} className="flex items-start gap-3 rounded-lg border p-3">
                    <RadioGroupItem value={String(index)} id={`prompt-${index}`} className="mt-1" />
                    <div>
                      <Label htmlFor={`prompt-${index}`} className="font-semibold">
                        Prompt {index + 1} · {prompt.aspect_ratio ?? "—"}
                      </Label>
                      <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">{prompt.prompt}</p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </section>

            <section className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border p-4 space-y-2">
                <h3 className="font-semibold text-base text-gray-900 dark:text-white">Social</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <span className="font-medium">Post corto:</span> {resultData[0]?.social?.post_corto ?? "—"}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <span className="font-medium">Caption video:</span> {resultData[0]?.social?.caption_video ?? "—"}
                </p>
                {Array.isArray(resultData[0]?.social?.hashtags) && resultData[0]?.social?.hashtags.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {resultData[0].social.hashtags.map((tag: string) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-semibold text-base text-gray-900 dark:text-white">Seleccionar Imagen</h3>
                <p className="text-sm text-muted-foreground">Selecciona la mejor imagen para la noticia</p>
              </div>
              {Array.isArray(resultData[0]?.images_results) && resultData[0]?.images_results.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {resultData[0].images_results.slice(0, 6).map((image: any, index: number) => (
                    <div
                      key={image.position || index}
                      onClick={() => setSelectedImage(image)}
                      className={`relative cursor-pointer rounded-lg border-2 overflow-hidden transition-all ${
                        selectedImage?.position === image.position || selectedImage?.original === image.original
                          ? "border-blue-500 ring-2 ring-blue-200 dark:ring-blue-800"
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                      }`}
                    >
                      <div className="aspect-video overflow-hidden bg-gray-100 dark:bg-gray-800">
                        <img
                          src={image.thumbnail || image.original}
                          alt={image.title || `Imagen ${index + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = "/placeholder.svg";
                          }}
                        />
                      </div>
                      {selectedImage?.position === image.position || selectedImage?.original === image.original ? (
                        <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full p-1">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No hay imágenes disponibles</p>
              )}
            </section>

            <div className="flex justify-end">
              <Button 
                onClick={handleConfirmVariant} 
                disabled={isConfirmingNote || !selectedVariant || !selectedImage}
              >
                {isConfirmingNote ? "Confirmando..." : "Confirmar selección"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {isAwaitingWorkflow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="rounded-lg bg-white dark:bg-gray-900 p-6 shadow-xl text-center space-y-3 max-w-sm">
            <div className="flex justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-500" />
            </div>
            <p className="text-base font-semibold text-gray-900 dark:text-gray-100">Esperando respuesta de n8n</p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Este proceso puede tardar hasta 5 minutos. No cierres esta ventana.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default function AutomatizacionNoticiasPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useUserStore()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [processingMessage, setProcessingMessage] = useState("Procesando automatización")

  // Eliminar todos los estados e inputs que no estén en la lista oficial
  // Mantener solo los siguientes estados:
  const [tema_nota, setTemaNota] = useState("");
  const [formato_salida, setFormatoSalida] = useState("");
  const [tono, setTono] = useState("");
  const [emocion_predominante, setEmocionPredominante] = useState("");
  const [enfoque_editorial, setEnfoqueEditorial] = useState("");
  const [audiencia, setAudiencia] = useState("");
  const [longitud_nota, setLongitudNota] = useState("");
  const [cta, setCta] = useState("");
  const [hashtags_forzados, setHashtagsForzados] = useState("");
  const [idioma, setIdioma] = useState("es");
  const [revision_humana, setRevisionHumana] = useState(false);
  const [opinion, setOpinion] = useState("");
  
  // Estados para el popup de confirmación
  const [resultData, setResultData] = useState<any[]>([]);
  const [resultsModalOpen, setResultsModalOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<any | null>(null);
  const [isConfirmingNote, setIsConfirmingNote] = useState(false);
  const [isAwaitingWorkflow, setIsAwaitingWorkflow] = useState(false);

  // Redirigir si no está autenticado
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth")
    }
  }, [isAuthenticated, router])

  const handleSubmit = async () => {
    if (!user) {
      toast.error("Debes iniciar sesión para crear una automatización");
      router.push("/auth");
      return;
    }
    // Validación básica
    if (!tema_nota || !formato_salida || !tono || !emocion_predominante || !enfoque_editorial || !audiencia || !longitud_nota || !idioma) {
      toast.error("Por favor completa todos los campos requeridos");
      return;
    }
    setIsSubmitting(true);
    try {
      // Obtener token de sesión para autorización
      const session = await supabase.auth.getSession();
      const token = session?.data?.session?.access_token;
      
      // Paso 1: Crear video y obtener videoId
      const resVideo = await fetch("/api/create-news-automation", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({}),
      });
      const dataVideo = await resVideo.json();
      if (!resVideo.ok || !dataVideo.success) {
        throw new Error(dataVideo.error || "Error al crear el video");
      }
      const videoId = dataVideo.videoId;
      // Paso 2: Enviar opciones
      const resOptions = await fetch("/api/create-news-automation", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          video_id: videoId,
          tema_nota,
          formato_salida,
          tono,
          emocion_predominante,
          enfoque_editorial,
          audiencia,
          longitud_nota,
          cta,
          hashtags_forzados,
          idioma,
          revision_humana,
          opinion,
        }),
      });
      const dataOptions = await resOptions.json();
      if (!resOptions.ok || !dataOptions.success) {
        throw new Error(dataOptions.error || "Error al guardar la automatización");
      }
      
      // Enviar al webhook de n8n y esperar respuesta
      setIsAwaitingWorkflow(true);
      const abortController = typeof window !== "undefined" ? new AbortController() : undefined;
      const timeoutId = abortController ? window.setTimeout(() => abortController.abort(), WORKFLOW_MAX_WAIT_MS) : undefined;

      const response = await fetch("/api/n8n/news-automation", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          video_id: videoId,
          tema_nota,
          formato_salida,
          tono,
          emocion_predominante,
          enfoque_editorial,
          audiencia,
          longitud_nota,
          cta,
          hashtags_forzados,
          idioma,
          revision_humana,
          opinion,
        }),
        signal: abortController?.signal,
      });

      if (timeoutId) {
        window.clearTimeout(timeoutId);
      }

      if (!response.ok) {
        throw new Error("No se pudo generar la automatización");
      }

      const resultJson = await response.json();
      const payloadArray = Array.isArray(resultJson.data)
        ? resultJson.data
        : resultJson.data
        ? [resultJson.data]
        : [];

      setIsAwaitingWorkflow(false);

      if (payloadArray.length) {
        setResultData(payloadArray);
        const firstResult = payloadArray[0];
        const firstVariantKey = firstResult?.variantes_redaccion
          ? Object.keys(firstResult.variantes_redaccion)[0] ?? null
          : null;
        setSelectedVariant(firstVariantKey);
        const prompts = firstResult?.imagenes?.prompts_falai ?? [];
        setSelectedPromptId(prompts.length > 0 ? "0" : null);
        // Inicializar con la primera imagen si existe
        const images = firstResult?.images_results ?? [];
        setSelectedImage(images[0] ?? null);
        setResultsModalOpen(true);
      } else {
        toast.message("Automatización creada, pero no se recibieron resultados adicionales");
      }

      toast.success("Automatización creada y enviada correctamente a n8n");
    } catch (error) {
      console.error("Error:", error);
      if (error instanceof DOMException && error.name === "AbortError") {
        toast.error("n8n tardó más de 5 minutos en responder. Intenta nuevamente.");
      } else {
        toast.error(error instanceof Error ? error.message : "Error al crear la automatización");
      }
    } finally {
      setIsSubmitting(false);
      setIsAwaitingWorkflow(false);
    }
  };

  const handleConfirmVariant = async () => {
    if (!resultData.length) {
      toast.error("No hay datos de la automatización para confirmar");
      return;
    }
    if (!selectedVariant) {
      toast.error("Selecciona una variante de redacción");
      return;
    }
    if (!selectedImage) {
      toast.error("Selecciona una imagen");
      return;
    }

    const firstResult = resultData[0];
    const variantData = firstResult?.variantes_redaccion?.[selectedVariant];
    const prompts = firstResult?.imagenes?.prompts_falai ?? [];
    const promptIndex = selectedPromptId ? parseInt(selectedPromptId, 10) : 0;
    const promptData = prompts[promptIndex] ?? null;

    setIsConfirmingNote(true);
    try {
      const response = await fetch("/api/n8n/news-confirmation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...firstResult,
          selected_variant_key: selectedVariant,
          selected_variant: variantData,
          selected_prompt: promptData,
          selected_image: {
            title: selectedImage.title || "",
            url: selectedImage.original || selectedImage.thumbnail || "",
            thumbnail: selectedImage.thumbnail || "",
            source: selectedImage.source || "",
          },
        }),
      });

      const responseData = await response.json();

      if (!response.ok || !responseData.success) {
        throw new Error(responseData.error || "No se pudo confirmar la automatización");
      }

      toast.success("Automatización confirmada exitosamente");
      setResultsModalOpen(false);
      router.push("/dashboard-client");
    } catch (err) {
      console.error("Error confirming automation:", err);
      toast.error("Hubo un problema al confirmar la automatización");
    } finally {
      setIsConfirmingNote(false);
    }
  };

  if (processing) {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/50 backdrop-blur-sm"
        role="status"
        aria-busy="true"
        aria-live="polite"
      >
        <div className="text-center space-y-4">
          <div
            style={{
              width: '64px',
              height: '64px',
              border: '6px solid rgba(229, 231, 235, 0.6)',
              borderTop: '6px solid #3b82f6',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto'
            }}
          ></div>
          <h2 className="text-xl font-medium text-white">{processingMessage}</h2>
          <p className="text-gray-200">Estamos generando tu automatización de noticias...</p>
          <div className="pt-2">
            <Button
              onClick={() => {
                setProcessing(false)
                router.push("/dashboard-client")
              }}
              variant="secondary"
            >
              Ir a biblioteca
            </Button>
          </div>
        </div>
        <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Encabezado de la página */}
      <div className="mb-12 text-center max-w-4xl mx-auto">
        <div className="flex justify-start mb-4">
          <Button variant="ghost" onClick={() => router.back()}>
            <ChevronLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
        </div>
        <h1 className="text-4xl font-bold mb-3 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Automatización de Noticias
        </h1>
        <p className="text-muted-foreground text-lg font-medium">
          Descubre las últimas tendencias y crea contenido viral automáticamente
        </p>
      </div>

      {/* SECCIÓN 1: Panel de Noticias (Arriba) */}
      <section className="max-w-5xl mx-auto mb-16">
        <div className="flex items-center gap-2 mb-6 border-b pb-4 border-gray-200 dark:border-gray-800">
          <Newspaper className="h-6 w-6 text-blue-600" /> 
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Últimas Noticias</h2>
        </div>
        <NewsPanel />
      </section>

      {/* Divisor visual */}
      <div className="relative flex py-5 items-center max-w-3xl mx-auto">
        <div className="flex-grow border-t border-gray-300 dark:border-gray-700"></div>
        <span className="flex-shrink-0 mx-4 text-gray-400 text-sm uppercase tracking-wider font-semibold">
          Configuración Manual
        </span>
        <div className="flex-grow border-t border-gray-300 dark:border-gray-700"></div>
      </div>

      {/* SECCIÓN 2: Formulario de Configuración (Debajo del panel de noticias) */}
      <section className="max-w-3xl mx-auto mt-12">
        <TooltipProvider>
          <Card className="dark:bg-gray-900 dark:border-gray-700 shadow-xl border-t-4 border-t-blue-600">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-2xl font-bold text-gray-900 dark:text-white">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Settings className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                Configuración de Contenido
              </CardTitle>
              <p className="text-muted-foreground">
                Define los parámetros para generar tu video a partir de una noticia o tema manual.
              </p>
            </CardHeader>

            <CardContent className="space-y-8 pt-6">
              {/* 1. INPUTS MANUALES */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    Tema de la nota *
                    <Tooltip>
                      <TooltipTrigger>
                        <Info size={16} className="text-blue-500" />
                      </TooltipTrigger>
                      <TooltipContent>Describe el tema principal.</TooltipContent>
                    </Tooltip>
                  </Label>
                  <Input
                    value={tema_nota}
                    onChange={e => setTemaNota(e.target.value)}
                    className="h-11"
                    placeholder="Ej: Lanzamiento del iPhone 16, Crisis climática..."
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    CTA (Llamado a la acción) *
                    <Tooltip>
                      <TooltipTrigger>
                        <Info size={16} className="text-blue-500" />
                      </TooltipTrigger>
                      <TooltipContent>Define la acción exacta que deseas que realice la audiencia al terminar de ver el contenido. </TooltipContent>
                    </Tooltip>
                  </Label>
                  <Input
                    value={cta}
                    onChange={e => setCta(e.target.value)}
                    className="h-11"
                    placeholder="Ej: ¿Buscas ventas, debate, o que compartan?"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    Hashtags forzados *
                    <Tooltip>
                      <TooltipTrigger>
                        <Info size={16} className="text-blue-500" />
                      </TooltipTrigger>
                      <TooltipContent>Etiquetas obligatorias de tu marca o campaña. La IA las colocará al principio de la lista, antes de sugerir hashtags virales adicionales relacionados con el tema. </TooltipContent>
                    </Tooltip>
                  </Label>
                  <Input
                    value={hashtags_forzados}
                    onChange={e => setHashtagsForzados(e.target.value)}
                    className="h-11"
                    placeholder="Ej: #Marketing, #IA, #Tendencias (Escribe los hashtags separados por coma)"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    Opinion *
                    <Tooltip>
                      <TooltipTrigger>
                        <Info size={16} className="text-blue-500" />
                      </TooltipTrigger>
                      <TooltipContent>Es la brújula moral de la IA. Escribe tu sentir real o postura editorial (indignación, alegría, sarcasmo). La IA no publicará esto literal, pero lo usará para darle personalidad y ángulo a toda la redacción (Utiliza palabras coloquiales). </TooltipContent>
                    </Tooltip>
                  </Label>
                  <Input
                    value={opinion}
                    onChange={e => setOpinion(e.target.value)}
                    className="h-11"
                    placeholder="Ej:Se pasaron de lanza con estos precios, Ej: Se la rifaron con este proyecto,"
                  />
                </div>
              </div>

              {/* Separador visual */}
              <div className="border-t border-gray-200 dark:border-gray-800"></div>

              {/* 2. MENÚS DE OPCIONES */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Formato de salida */}
                <div className="space-y-2">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    Formato de salida *
                    <Tooltip>
                      <TooltipTrigger>
                        <Info size={16} className="text-blue-500" />
                      </TooltipTrigger>
                      <TooltipContent>Define la estructura del texto generado.</TooltipContent>
                    </Tooltip>
                  </Label>
                  <Select value={formato_salida} onValueChange={setFormatoSalida}>
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Selecciona formato" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="web_article">Artículo para Blog (SEO)</SelectItem>
                      <SelectItem value="social_post">Post (LinkedIn/FB)</SelectItem>
                      <SelectItem value="social_thread">Hilo (Twitter/X)</SelectItem>
                      <SelectItem value="social_carousel">Texto para Carrusel</SelectItem>
                      <SelectItem value="video_script">Guion de Video (TikTok)</SelectItem>
                      <SelectItem value="newsletter">Boletín de Email</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Tono */}
                <div className="space-y-2">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    Tono *
                    <Tooltip>
                      <TooltipTrigger>
                        <Info size={16} className="text-blue-500" />
                      </TooltipTrigger>
                      <TooltipContent>La personalidad y voz de la redacción.</TooltipContent>
                    </Tooltip>
                  </Label>
                  <Select value={tono} onValueChange={setTono}>
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Selecciona tono" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="informativo">Periodístico / Objetivo</SelectItem>
                      <SelectItem value="emocional">Empático / Cercano</SelectItem>
                      <SelectItem value="humoristico">Humorístico / Ingenioso</SelectItem>
                      <SelectItem value="polemico">Polémico / Debate</SelectItem>
                      <SelectItem value="corporativo">Corporativo / Serio</SelectItem>
                      <SelectItem value="inspirador">Motivacional / Líder</SelectItem>
                      <SelectItem value="urgente">Urgente / Breaking News</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Emoción */}
                <div className="space-y-2">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    Emoción predominante *
                    <Tooltip>
                      <TooltipTrigger>
                        <Info size={16} className="text-blue-500" />
                      </TooltipTrigger>
                      <TooltipContent>La sensación que queremos provocar.</TooltipContent>
                    </Tooltip>
                  </Label>
                  <Select value={emocion_predominante} onValueChange={setEmocionPredominante}>
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Selecciona emoción" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="curiosidad">Curiosidad (Clickbait ético)</SelectItem>
                      <SelectItem value="asombro">Asombro / Wow</SelectItem>
                      <SelectItem value="indignacion">Indignación (Viral)</SelectItem>
                      <SelectItem value="alegria">Alegría / Entretenimiento</SelectItem>
                      <SelectItem value="esperanza">Esperanza / Solución</SelectItem>
                      <SelectItem value="miedo_fomo">Miedo / FOMO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Enfoque */}
                <div className="space-y-2">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    Enfoque editorial *
                    <Tooltip>
                      <TooltipTrigger>
                        <Info size={16} className="text-blue-500" />
                      </TooltipTrigger>
                      <TooltipContent>El ángulo de análisis.</TooltipContent>
                    </Tooltip>
                  </Label>
                  <Select value={enfoque_editorial} onValueChange={setEnfoqueEditorial}>
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Selecciona enfoque" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="neutral">Resumen Neutral</SelectItem>
                      <SelectItem value="como_me_afecta">¿Cómo me afecta?</SelectItem>
                      <SelectItem value="principiantes">Explicación Sencilla (101)</SelectItem>
                      <SelectItem value="analisis_experto">Análisis Profundo</SelectItem>
                      <SelectItem value="prediccion">Futuro / Tendencias</SelectItem>
                      <SelectItem value="contrarian">Opinión Contracorriente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Audiencia */}
                <div className="space-y-2">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    Audiencia *
                  </Label>
                  <Select value={audiencia} onValueChange={setAudiencia}>
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Selecciona audiencia" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">Público General</SelectItem>
                      <SelectItem value="tech">Tech / Geeks</SelectItem>
                      <SelectItem value="marketing">Marketers</SelectItem>
                      <SelectItem value="negocios">Emprendedores / Dueños</SelectItem>
                      <SelectItem value="jovenes">Gen Z</SelectItem>
                      <SelectItem value="profesionales">Profesionales Corp.</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Idioma */}
                <div className="space-y-2">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    Idioma *
                  </Label>
                  <Select value={idioma} onValueChange={setIdioma}>
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Selecciona idioma" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="es">🇪🇸 Español</SelectItem>
                      <SelectItem value="en">🇺🇸 Inglés</SelectItem>
                      <SelectItem value="fr">🇫🇷 Francés</SelectItem>
                      <SelectItem value="pt">🇧🇷 Portugués</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Longitud */}
                <div className="space-y-2">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    Longitud de la nota *
                  </Label>
                  <Select value={longitud_nota} onValueChange={setLongitudNota}>
                    <SelectTrigger className="h-11">
                      <SelectValue placeholder="Selecciona longitud" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="corto">Corto (Redes Sociales)</SelectItem>
                      <SelectItem value="medio">Medio (Blog/Noticia)</SelectItem>
                      <SelectItem value="largo">Largo (Reportaje)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Switch de revisión */}
              <div className="space-y-2 mt-4">
                <Label className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  Revisión humana antes de publicar
                </Label>

                <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-4 py-3">
                  <div className="space-y-1">
                    <p className="text-sm font-medium">
                      {revision_humana
                        ? "El contenido se guardará como borrador para revisión."
                        : "El contenido se publicará directamente sin revisión."}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Se guardará como borrador en lugar de publicarse directamente.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setRevisionHumana((prev) => !prev)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full border transition-colors ${
                      revision_humana
                        ? "bg-emerald-500 border-emerald-500"
                        : "bg-gray-300 border-gray-400"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                        revision_humana ? "translate-x-5" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TooltipProvider>

        {/* Botón de Acción Principal */}
        <div className="mt-8 flex justify-end">
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            size="lg"
            className="text-base font-medium"
          >
            {isSubmitting ? (
              <>
                <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
                Procesando...
              </>
            ) : (
              "Crear Automatización"
            )}
          </Button>
        </div>
      </section>

      {/* Overlay de espera para la automatización */}
      {isAwaitingWorkflow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="rounded-lg bg-white dark:bg-gray-900 p-6 shadow-xl text-center space-y-3 max-w-sm">
            <div className="flex justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-500" />
            </div>
            <p className="text-base font-semibold text-gray-900 dark:text-gray-100">
              Esperando respuesta de n8n
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Este proceso puede tardar hasta 5 minutos. No cierres esta ventana.
            </p>
          </div>
        </div>
      )}

      {/* Modal de resultados de la automatización */}
      <Dialog
        open={resultsModalOpen}
        onOpenChange={(open) => {
          setResultsModalOpen(open);
          if (!open) {
            setResultData([]);
            setSelectedVariant(null);
            setSelectedPromptId(null);
            setSelectedImage(null);
            setIsConfirmingNote(false);
          }
        }}
      >
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Resultados generados por n8n</DialogTitle>
            {resultData[0]?.meta?.titulo_original && (
              <DialogDescription>{resultData[0].meta.titulo_original}</DialogDescription>
            )}
          </DialogHeader>

          <div className="space-y-6">
            <section className="rounded-lg border p-4 space-y-2">
              <h3 className="font-semibold text-base text-gray-900 dark:text-white">Información meta</h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                <span className="font-medium">Título original:</span>{" "}
                {resultData[0]?.meta?.titulo_original ?? "—"}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                <span className="font-medium">Tema:</span> {resultData[0]?.meta?.tema ?? "—"}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                <span className="font-medium">Categoría:</span>{" "}
                {resultData[0]?.meta?.categoria ?? "—"}
              </p>
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-semibold text-base text-gray-900 dark:text-white">
                  Variantes de redacción
                </h3>
                <p className="text-sm text-muted-foreground">
                  Selecciona una variante para visualizarla
                </p>
              </div>
              <RadioGroup
                value={selectedVariant ?? ""}
                onValueChange={setSelectedVariant}
                className="space-y-3"
              >
                {Object.entries(resultData[0]?.variantes_redaccion ?? {}).map(
                  ([key, value]: [string, any]) => (
                    <div key={key} className="flex items-start gap-3 rounded-lg border p-3">
                      <RadioGroupItem value={key} id={`variant-${key}`} className="mt-1" />
                      <div>
                        <Label htmlFor={`variant-${key}`} className="font-semibold capitalize">
                          {key.replace(/_/g, " ")}
                        </Label>
                        {value?.titulo && (
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            {value.titulo}
                          </p>
                        )}
                      </div>
                    </div>
                  )
                )}
              </RadioGroup>

              <div className="rounded-lg border bg-muted/30 p-4 space-y-3">
                {selectedVariant ? (
                  (() => {
                    const variantData =
                      resultData[0]?.variantes_redaccion?.[selectedVariant];
                    if (!variantData) {
                      return (
                        <p className="text-sm text-muted-foreground">
                          Selecciona una variante para verla.
                        </p>
                      );
                    }
                    if (variantData?.preguntas_respuestas) {
                      return (
                        <div className="space-y-3">
                          {variantData?.titulo && (
                            <h4 className="font-semibold text-gray-900 dark:text-white">
                              {variantData.titulo}
                            </h4>
                          )}
                          {Array.isArray(variantData.preguntas_respuestas) &&
                            variantData.preguntas_respuestas.map(
                              (item: any, idx: number) => (
                                <div key={idx} className="space-y-1">
                                  <p className="font-medium text-sm">{item.pregunta}</p>
                                  <p className="text-sm text-gray-700 dark:text-gray-300">
                                    {item.respuesta}
                                  </p>
                                </div>
                              )
                            )}
                        </div>
                      );
                    }
                    return (
                      <div className="space-y-2">
                        {variantData?.titulo && (
                          <h4 className="font-semibold text-gray-900 dark:text-white">
                            {variantData.titulo}
                          </h4>
                        )}
                        {variantData?.entradilla && (
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                            {variantData.entradilla}
                          </p>
                        )}
                        {variantData?.cuerpo && (
                          <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">
                            {variantData.cuerpo}
                          </p>
                        )}
                      </div>
                    );
                  })()
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Selecciona una variante para verla.
                  </p>
                )}
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-semibold text-base text-gray-900 dark:text-white">
                  Prompts FalAI
                </h3>
                <p className="text-sm text-muted-foreground">
                  Selecciona el prompt a utilizar
                </p>
              </div>
              <RadioGroup
                value={selectedPromptId ?? ""}
                onValueChange={setSelectedPromptId}
                className="space-y-3"
              >
                {(resultData[0]?.imagenes?.prompts_falai ?? []).map((prompt: any, index: number) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 rounded-lg border p-3"
                  >
                    <RadioGroupItem
                      value={String(index)}
                      id={`prompt-${index}`}
                      className="mt-1"
                    />
                    <div>
                      <Label htmlFor={`prompt-${index}`} className="font-semibold">
                        Prompt {index + 1} · {prompt.aspect_ratio ?? "—"}
                      </Label>
                      <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line">
                        {prompt.prompt}
                      </p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </section>

            <section className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border p-4 space-y-2">
                <h3 className="font-semibold text-base text-gray-900 dark:text-white">
                  Social
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <span className="font-medium">Post corto:</span>{" "}
                  {resultData[0]?.social?.post_corto ?? "—"}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <span className="font-medium">Caption video:</span>{" "}
                  {resultData[0]?.social?.caption_video ?? "—"}
                </p>
                {Array.isArray(resultData[0]?.social?.hashtags) &&
                  resultData[0]?.social?.hashtags.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {resultData[0].social.hashtags.map((tag: string) => (
                        <Badge key={tag} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
              </div>
            </section>

            <section className="space-y-2 rounded-lg border p-4">
              <h3 className="font-semibold text-base text-gray-900 dark:text-white">
                Imágenes
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                <span className="font-medium">Queries SerpAPI:</span>{" "}
                {resultData[0]?.imagenes?.queries_serpapi ?? "—"}
              </p>
            </section>

            <section className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-semibold text-base text-gray-900 dark:text-white">
                  Seleccionar Imagen
                </h3>
                <p className="text-sm text-muted-foreground">
                  Selecciona la mejor imagen para la automatización
                </p>
              </div>
              {Array.isArray(resultData[0]?.images_results) &&
              resultData[0]?.images_results.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {resultData[0].images_results.slice(0, 6).map((image: any, index: number) => (
                    <div
                      key={image.position || index}
                      onClick={() => setSelectedImage(image)}
                      className={`relative cursor-pointer rounded-lg border-2 overflow-hidden transition-all ${
                        selectedImage?.position === image.position ||
                        selectedImage?.original === image.original
                          ? "border-blue-500 ring-2 ring-blue-200 dark:ring-blue-800"
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                      }`}
                    >
                      <div className="aspect-video overflow-hidden bg-gray-100 dark:bg-gray-800">
                        <img
                          src={image.thumbnail || image.original}
                          alt={image.title || `Imagen ${index + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = "/placeholder.svg";
                          }}
                        />
                      </div>
                      {selectedImage?.position === image.position ||
                      selectedImage?.original === image.original ? (
                        <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full p-1">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No hay imágenes disponibles</p>
              )}
            </section>

            <div className="flex justify-end">
              <Button
                onClick={handleConfirmVariant}
                disabled={isConfirmingNote || !selectedVariant || !selectedImage}
              >
                {isConfirmingNote ? "Confirmando..." : "Confirmar selección"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
