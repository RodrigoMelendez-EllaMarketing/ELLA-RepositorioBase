-- Actualizar la tabla video_general_options con los nuevos campos
ALTER TABLE video_general_options 
DROP COLUMN IF EXISTS title,
DROP COLUMN IF EXISTS topic,
DROP COLUMN IF EXISTS hook,
DROP COLUMN IF EXISTS format,
DROP COLUMN IF EXISTS sources,
DROP COLUMN IF EXISTS restricted_words,
DROP COLUMN IF EXISTS duration,
DROP COLUMN IF EXISTS banned_topics,
DROP COLUMN IF EXISTS keywords,
DROP COLUMN IF EXISTS ai_voice_over,
DROP COLUMN IF EXISTS subtitles,
DROP COLUMN IF EXISTS b_roll,
DROP COLUMN IF EXISTS typography,
DROP COLUMN IF EXISTS music_source,
DROP COLUMN IF EXISTS b_roll_source,
DROP COLUMN IF EXISTS sound_effects_source,
DROP COLUMN IF EXISTS clip_count,
DROP COLUMN IF EXISTS desired_tone,
DROP COLUMN IF EXISTS target_audience;

-- Agregar los nuevos campos
ALTER TABLE video_general_options 
ADD COLUMN titulo TEXT,
ADD COLUMN tema_principal TEXT,
ADD COLUMN tipo_hook TEXT,
ADD COLUMN tono_deseado TEXT,
ADD COLUMN audiencia_objetivo TEXT,
ADD COLUMN cantidad_clips TEXT,
ADD COLUMN duracion_total TEXT,
ADD COLUMN palabras_prohibidas TEXT,
ADD COLUMN temas_prohibidos TEXT,
ADD COLUMN estilo_visual TEXT,
ADD COLUMN paleta_color TEXT,
ADD COLUMN angulos_camara TEXT,
ADD COLUMN efectos_sonido TEXT,
ADD COLUMN inspiracion_estetica TEXT;

-- Verificar la estructura actualizada
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'video_general_options' 
ORDER BY ordinal_position;
