"use client"

import React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Video, Camera, Lightbulb, Target, Mic, Eye, Sparkles } from "lucide-react"

export default function ManualUsuarioPage() {
  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center space-x-3">
          <BookOpen className="h-10 w-10 text-fuchsia-600 dark:text-fuchsia-400 dark:text-fuchsia-400" />
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 dark:text-gray-100">Manual de Usuario</h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 dark:text-gray-300 mt-2">Guía para Crear Prompts de Video con Veo3 (Fal.ai)</p>
          </div>
        </div>
        <div className="max-w-4xl mx-auto">
          <p className="text-lg text-gray-700 dark:text-gray-300 dark:text-gray-300 leading-relaxed">
            Los prompts que escribas guiarán directamente a la IA en la creación de tus videos. Entre más claros, 
            detallados y coherentes sean, mejores serán los resultados. Cuando tu flujo genera varios clips, todos los 
            prompts deben mantener continuidad narrativa, estética y emocional, para que juntos formen un video 
            final atractivo y viral.
          </p>
        </div>
      </div>

      {/* Sección 1: Elementos Clave */}
      <Card className="border-fuchsia-200 dark:dorder-fuchsia-800 bark:border-fuchsia-800 bg-gradient-to-br from dark:from-fuchsia-950/20 dark:to-purple-950/20-fuchsia-50 to-purple-50 dark:from-fuchsia-950/20 dark:to-purple-950/20">
        <CardHeader>
          <CardTitle className="flex items-center space-x-3 text-2xl text-gray-900 dark:text-gray-100 text-gray-900 dark:text-gray-100">
            <Target className="h-7 w-7 text-fuchsia-600 dark:text-fuchsia-400 dark:text-fuchsia-400" />
            <span>1. Elementos Clave de un Buen Prompt</span>
          </CardTitle>
          <CardDescription className="text-base text-gray-600 dark:text-gray-400 text-gray-600 dark:text-gray-400">
            Cada elemento contribuye a crear un prompt poderoso y específico
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          
          {/* Estilo de video */}
          <div className="border-l-4 border-fuchsia-500 dark:border-fuchsia-400 dark:border-f/50 dark:bg-gray-800uchsia-400 pl-6 bg-white/50 dark:bg-gray-800/50 p-4 rounded-r-lg">
            <h3 className="text-xl font-semibold text-fuchsia-800 dark:text-fuchsia-300 dark:text-fuchsia-300 mb-3 flex items-center space-x-2">
              <Sparkles className="h-5 w-5" />
              <span>Estilo de video (Dirección artística)</span>
            </h3>
            <p className="text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-3">
              Comienza definiendo el estilo visual de tu video. Esto establece todo el ambiente y la estética. Sé 
              específico. En lugar de "un video genial", intenta "una toma cinematográfica," "una animación retro de 8 
              bits," o "un estilo de documental hiperrealista."
            </p>
            <div className="bg-fuchsia-100 dark:bg-fuchsia-900/30 dark:bg-fuchsia-900/30 p-3 rounded-lg">
              <p className="text-fuchsia-800 dark:text-duchsia-200 fark:text-fuchsia-200 font-medium">
                💡 Esta es, posiblemente, la parte más crucial de cualquier prompt de Veo3, ya que guía el motor creativo de la IA.
              </p>
            </div>
          </div>

          {/* Entorno y escenario */}
          <div className="border-l-4 border-purple-500 dark:border-purple-400 dark:border-purpldark:bg-gray-800/50 e-400 pl-6 bg-white/50 dark:bg-gray-800/50 p-4 rounded-r-lg">
            <h3 className="text-xl font-semibold text-purple-800 dark:text-purple-300 dark:text-purple-300 mb-3 flex items-center space-x-2">
              <Eye className="h-5 w-5" />
              <span>Entorno y escenario (La escena)</span>
            </h3>
            <p className="text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-3">
              ¿Dónde tiene lugar tu escena? Describe la ubicación, la hora del día y la atmósfera general. Cuanto más 
              detallado seas, mejor será el resultado.
            </p>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-red-50 dark:bg-red-900/20 dark:bg-red-900/20 p-3 rounded-lg bo dark:border-red-800rder border-red-200 dark:border-red-800">
                <p className="text-red-700 dark:text-red-300 dark:text-red-300 font-medium">❌ Genérico:</p>
                <p className="text-red-600 dark:text-red-400 dark:text-red-400">"una ciudad"</p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 dark:bg-green-900/20 p-3 rounded-lg 00 dark:border-green-8border border-green-200 dark:border-green-800">
                <p className="text-green-700 dark:text-green-300 dark:text-green-300 font-medium">✅ Específico:</p>
                <p className="text-green-600 dark:text-green-400 dark:text-green-400">"una bulliciosa calle de una ciudad cyberpunk a medianoche, con letreros de neón reflejados en charcos"</p>
              </div>
            </div>
          </div>

          {/* Detalles visuales y de audio */}
          <div className="border-l-4 border-blue-500 dark:border-blue-400 dark:border-b/50 dark:bg-gray-800lue-400 pl-6 bg-white/50 dark:bg-gray-800/50 p-4 rounded-r-lg">
            <h3 className="text-xl font-semibold text-blue-800 dark:text-blue-300 dark:text-blue-300 mb-3 flex items-center space-x-2">
              <Mic className="h-5 w-5" />
              <span>Detalles visuales y de audio (Información sensorial)</span>
            </h3>
            <p className="text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-3">
              Agrega detalles sensoriales para dar vida a tu escena. Piensa en lo que el espectador verá y escuchará. 
              Menciona objetos, colores o sonidos específicos.
            </p>
            <div className="bg-blue-100 dark:bg-blue-900/30 dark:bg-blue-900/30 p-3 rounded-lg">
              <p className="text-blue-800 dark:text-blue-200 dark:text-blue-200 font-medium mb-2">Ejemplos de detalles sensoriales:</p>
              <ul className="text-blue-700 dark:text-blue-300 dark:text-blue-300 space-y-1">
                <li>• "gotas de lluvia a cámara lenta"</li>
                <li>• "luz de vela parpadeante"</li>
                <li>• "el suave zumbido de un motor futurista"</li>
              </ul>
            </div>
          </div>

          {/* Lenguaje de cámara */}
          <div className="border-l-4 border-green-500 dark:border-green-400 dark:border-greendark:bg-gray-800/50 -400 pl-6 bg-white/50 dark:bg-gray-800/50 p-4 rounded-r-lg">
            <h3 className="text-xl font-semibold text-green-800 dark:text-green-300 dark:text-green-300 mb-3 flex items-center space-x-2">
              <Camera className="h-5 w-5" />
              <span>Lenguaje de cámara (Composición de la toma)</span>
            </h3>
            <p className="text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-3">
              Utiliza términos cinematográficos para guiar la cámara. ¿Quieres una toma amplia o un primer plano? ¿La 
              cámara debe moverse o quedarse quieta?
            </p>
            <div className="bg-green-100 dark:bg-green-900/30 dark:bg-green-900/30 p-3 rounded-lg">
              <p className="text-green-800 dark:text-green-200 dark:text-green-200 font-medium mb-2">Términos cinematográficos útiles:</p>
              <ul className="text-green-700 dark:text-green-300 dark:text-green-300 space-y-1">
                <li>• "una panorámica lenta"</li>
                <li>• "una toma de seguimiento dinámica"</li>
                <li>• "un zoom dramático"</li>
              </ul>
            </div>
          </div>

          {/* Descripción del personaje */}
          <div className="border-l-4 border-orange-500 dark:border-orange-400 dark:border-orangdark:bg-gray-800/50 e-400 pl-6 bg-white/50 dark:bg-gray-800/50 p-4 rounded-r-lg">
            <h3 className="text-xl font-semibold text-orange-800 dark:text-orange-300 dark:text-orange-300 mb-3 flex items-center space-x-2">
              <Video className="h-5 w-5" />
              <span>Descripción del personaje (El sujeto)</span>
            </h3>
            <p className="text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-3">
              Si tu video presenta a un personaje, descríbelo en detalle. Ve más allá de la apariencia básica. Menciona 
              sus acciones, emociones e incluso su vestimenta.
            </p>
            <div className="bg-orange-100 dark:bg-orange-900/30 dark:bg-orange-900/30 p-3 rounded-lg">
              <p className="text-orange-800 dark:text-orange-200 dark:text-orange-200 font-medium">Ejemplo:</p>
              <p className="text-orange-700 dark:text-orange-300 dark:text-orange-300">"un cyborg futurista con ojos rojos brillantes, corriendo por un desierto desolado con una expresión decidida"</p>
            </div>
          </div>

          {/* Diálogo/Narración */}
          <div className="border-l-4 border-pink-500 dark:border-dink-400 park:border-pink-dark:bg-gray-800/50 400 pl-6 bg-white/50 dark:bg-gray-800/50 p-4 rounded-r-lg">
            <h3 className="text-xl font-semibold text-pink-800 dark:text-pink-300 dark:text-pink-300 mb-3 flex items-center space-x-2">
              <Lightbulb className="h-5 w-5" />
              <span>Diálogo/Narración (Palabra hablada)</span>
            </h3>
            <p className="text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-3">
              Si tu escena requiere palabras habladas, puedes incluirlas en tu prompt. Esta es una forma poderosa de 
              agregar un elemento narrativo.
            </p>
            <div className="bg-pink-100 dark:bg-dinka900/r0kp-3 :bg-pink-900/30 p-3 rounded-lg">
              <p className="text-pink-800 dark:text-pink-200 dark:text-pink-200 font-medium">Ejemplo:</p>
              <p className="text-pink-700 dark:text-pink-300 dark:text-pink-300">"Una niña susurra, 'Las estrellas están llamando', mientras observa una lluvia de meteoritos"</p>
            </div>
          </div>

        </CardContent>
      </Card>

      {/* Sección 2: Ejemplos Prácticos */}
      <Card className="border-blue-200 dark:dorder-blue-800 bark:border-blue-800 bg-gradient-to-br from dark:from-blue-950/20 dark:to-indigo-950/20-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
        <CardHeader>
          <CardTitle className="flex items-center space-x-3 text-2xl text-gray-900 dark:text-gray-100 text-gray-900 dark:text-gray-100">
            <Video className="h-7 w-7 text-blue-600 dark:text-blue-400 dark:text-blue-400" />
            <span>2. Tres Ejemplos de Prompts para Diferentes Escenarios</span>
          </CardTitle>
          <CardDescription className="text-base text-gray-600 dark:text-gray-400 text-gray-600 dark:text-gray-400">
            Analizar estos ejemplos te ayudará a ver cómo los diferentes componentes trabajan juntos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">

          {/* Ejemplo 1: Video estilo vlog */}
          <div className="bg-white dark:bg-gray-800 dark:bg-gray-800 p-6 rounded-lg bor00 dark:border-blue-8der border-blue-200 dark:border-blue-800 shadow-sm">
            <h3 className="text-xl font-bold text-blue-800 dark:text-blue-300 dark:text-blue-300 mb-4 flex items-center space-x-2">
              <span className="bg-blue-600 dark:bg-blue-500 dark:bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">1</span>
              <span>Video estilo vlog en primera persona (POV)</span>
            </h3>
            <div className="bg-blue-50 dark:bg-blue-900/20 dark:bg-blue-900/20 p-4 rounded-lg bord00 dark:border-blue-4er-l-4 border-blue-500 dark:border-blue-400">
              <p className="text-blue-900 dark:text-blue-200 dark:text-blue-200 font-medium mb-2">Prompt:</p>
              <p className="text-blue-800 dark:text-blue-300 dark:text-blue-300 leading-relaxed">
                Metraje estilo vlog en primera persona (POV) en 4K, con un aspecto cinematográfico realista. Un gran Yeti peludo sostiene una cámara a la distancia de su brazo, caminando lentamente por un bosque nevado cerca de un campamento humano recientemente abandonado. Habla con un tono sincero y emotivo mientras se graba a sí mismo — su aliento es visible en el aire frío. A su alrededor hay señales dispersas de actividad humana: huellas de botas, una fogata humeante y una tienda medio cerrada ondeando en el viento. El Yeti mueve la cámara para mostrar pistas y luego la vuelve hacia su rostro, reflejando esperanza, curiosidad y una silenciosa soledad. Un ligero movimiento de la cámara, audio ambiental natural (viento, crujido de la nieve) y la suave luz dorada de la hora mágica filtrándose entre los árboles completan la escena.
              </p>
            </div>
          </div>

          {/* Ejemplo 2: Video ASMR */}
          <div className="bg-white dark:bg-gray-800 dark:bg-gray-800 p-6 rounded-lg borde00 dark:border-purple-8r border-purple-200 dark:border-purple-800 shadow-sm">
            <h3 className="text-xl font-bold text-purple-800 dark:text-purple-300 dark:text-purple-300 mb-4 flex items-center space-x-2">
              <span className="bg-purple-600 dark:bg-purple-500 dark:bg-purple-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">2</span>
              <span>Video ASMR</span>
            </h3>
            <div className="bg-purple-50 dark:bg-purple-900/20 dark:bg-purple-900/20 p-4 rounded-lg border dark:border-purple-400-l-4 border-purple-500 dark:border-purple-400">
              <p className="text-purple-900 dark:text-purple-200 dark:text-purple-200 font-medium mb-2">Prompt:</p>
              <p className="text-purple-800 dark:text-purple-300 dark:text-purple-300 leading-relaxed">
                Es un video ASMR perfecto generado por IA. Filmado en una perspectiva macro extrema, un cuchillo corta un [litchi de vidrio suave, de apariencia similar a la gelatina, con una superficie exterior texturizada y rugosa que se asemeja a la piel del litchi. La superficie refleja la luz sutilmente, pareciendo escarchada y semi-translúcida con tonalidades blancas rosadas pálidas. En el interior, el vidrio es suave y brillante, revelando un núcleo reluciente con sutiles gradientes lechosos y micro-burbujas suspendidas que aportan profundidad y delicadeza] en varios pedazos. Reposa sobre una tabla de cortar de madera bañada por una cálida iluminación. Cada corte deliberado produce un rico paisaje sonoro ASMR en una sala por lo demás silenciosa.
              </p>
            </div>
          </div>

          {/* Ejemplo 3: Video de entrevista callejera */}
          <div className="bg-white dark:bg-gray-800 dark:bg-gray-800 p-6 rounded-lg border dark:border-green-800 border-green-200 dark:border-green-800 shadow-sm">
            <h3 className="text-xl font-bold text-green-800 dark:text-green-300 dark:text-green-300 mb-4 flex items-center space-x-2">
              <span className="bg-green-600 dark:bg-green-500 dark:bg-green-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">3</span>
              <span>Video de entrevista callejera</span>
            </h3>
            <div className="bg-green-50 dark:bg-green-900/20 dark:bg-green-900/20 p-4 rounded-lg border dark:border-green-400-l-4 border-green-500 dark:border-green-400">
              <p className="text-green-900 dark:text-green-200 dark:text-green-200 font-medium mb-2">Prompt:</p>
              <p className="text-green-800 dark:text-green-300 dark:text-green-300 leading-relaxed">
                Crea un video de entrevista callejera al estilo TikTok ambientado de noche en Times Square, Nueva York. El entorno incluye carteles brillantes y parpadeantes, pavimento reflectante, bocinas distantes, pasos, el ligero zumbido de la ciudad y el murmullo de la multitud. Usa una cámara de mano con un ligero movimiento tembloroso, filmado a nivel de los ojos en una composición de dos personas, con un lente gran angular y un enfoque profundo para un realismo inmersivo. Una mujer portuguesa rubia, segura de sí misma, de finales de los veintitantos, estilosa y carismática, con un vestido rojo sexy y tacones, sostiene un micrófono. Detiene a un hombre de aspecto un poco excéntrico y desaliñado, vestido con varias capas de ropa urbana. Los dos están cerca, encuadrados naturalmente bajo las luces brillantes. Ella habla de forma juguetona pero firme: "¿Preferirías construir tu casa un 30% más barata y un 40% más rápido... o volver a vivir con tu madre como un perdedor?" El hombre se detiene un momento y luego responde con un tono seco y directo: "¿Volver a vivir con mi madre? Ni pensarlo. Ya estoy construyendo la casa." Justo después de su línea, añade efectos de sonido meme de ritmo rápido: un "¡YOO!" con bajos potenciados, un leve suspiro o risa de la multitud, y un zoom rápido a su cara con un ligero efecto de glitch, y el ruido ambiente natural continúa de fondo. Sin subtítulos. Sin texto en pantalla. Sin marcas. El diálogo debe coincidir perfectamente con los labios y ser emocionalmente preciso. Mantén la energía moderna, viral y auténtica de la calle.
              </p>
            </div>
          </div>

        </CardContent>
      </Card>

      {/* Consejos finales */}
      <Card className="border-fuchsia-200 dark:dorder-fuchsia-800 bark:border-fuchsia-800 bg-gradient-to-br fr dark:from-fuchsia-950/20 dark:to-pink-950/20om-fuchsia-50 to-pink-50 dark:from-fuchsia-950/20 dark:to-pink-950/20">
        <CardHeader>
          <CardTitle className="flex items-center space-x-3 text-2xl text-gray-900 dark:text-gray-100 text-gray-900 dark:text-gray-100">
            <Sparkles className="h-7 w-7 text-fuchsia-600 dark:text-fuchsia-400 dark:text-fuchsia-400" />
            <span>Consejos para el Éxito</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h4 className="font-semibold text-fuchsia-800 dark:text-fuchsia-300 dark:text-fuchsia-300 text-lg">✅ Mejores Prácticas:</h4>
              <ul className="space-y-2 text-gray-700 dark:text-gray-300 dark:text-gray-300">
                <li className="flex items-start space-x-2">
                  <span className="text-green-500 font-bold">•</span>
                  <span>Sé específico y detallado en tus descripciones</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-green-500 font-bold">•</span>
                  <span>Mantén continuidad narrativa entre clips</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-green-500 font-bold">•</span>
                  <span>Usa términos cinematográficos profesionales</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-green-500 font-bold">•</span>
                  <span>Incluye detalles sensoriales (audio y visual)</span>
                </li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="font-semibold text-red-800 dark:text-red-300 dark:text-red-300 text-lg">❌ Evita:</h4>
              <ul className="space-y-2 text-gray-700 dark:text-gray-300 dark:text-gray-300">
                <li className="flex items-start space-x-2">
                  <span className="text-red-500 font-bold">•</span>
                  <span>Descripciones vagas o genéricas</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-red-500 font-bold">•</span>
                  <span>Cambios abruptos de estilo entre clips</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-red-500 font-bold">•</span>
                  <span>Prompts demasiado cortos o simples</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-red-500 font-bold">•</span>
                  <span>Ignorar la composición de la cámara</span>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

    </div>
  )
}
