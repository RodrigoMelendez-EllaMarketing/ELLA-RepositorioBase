-- Primero verificar el tipo de datos de user_id en la tabla videos
DO $$
DECLARE
    user_id_type text;
BEGIN
    SELECT data_type INTO user_id_type
    FROM information_schema.columns 
    WHERE table_name = 'videos' AND column_name = 'user_id';
    
    RAISE NOTICE 'Tipo de datos de user_id en videos: %', user_id_type;
END $$;

-- Crear tabla para video_guion_narrativo_options
CREATE TABLE IF NOT EXISTS video_guion_narrativo_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    personaje_principal TEXT NOT NULL,
    movimientos_personaje TEXT,
    escenario TEXT,
    angulo_camara TEXT,
    cantidad_clips INTEGER DEFAULT 5 CHECK (cantidad_clips >= 1 AND cantidad_clips <= 20),
    guion_personaje TEXT NOT NULL,
    epoca_tiempo TEXT,
    emocion_general TEXT,
    con_audio BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear índices para mejor rendimiento
CREATE INDEX IF NOT EXISTS idx_video_guion_narrativo_video_id ON video_guion_narrativo_options(video_id);
CREATE INDEX IF NOT EXISTS idx_video_guion_narrativo_created_at ON video_guion_narrativo_options(created_at);

-- Habilitar RLS (Row Level Security)
ALTER TABLE video_guion_narrativo_options ENABLE ROW LEVEL SECURITY;

-- Eliminar políticas existentes si existen
DROP POLICY IF EXISTS "Users can view their own video guion narrativo options" ON video_guion_narrativo_options;
DROP POLICY IF EXISTS "Users can insert their own video guion narrativo options" ON video_guion_narrativo_options;
DROP POLICY IF EXISTS "Users can update their own video guion narrativo options" ON video_guion_narrativo_options;
DROP POLICY IF EXISTS "Users can delete their own video guion narrativo options" ON video_guion_narrativo_options;

-- Crear políticas RLS sin comparación directa de tipos
CREATE POLICY "Users can view their own video guion narrativo options" ON video_guion_narrativo_options
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM videos 
            WHERE videos.id = video_guion_narrativo_options.video_id 
            AND videos.user_id = COALESCE(auth.uid()::text, '')
        )
    );

CREATE POLICY "Users can insert their own video guion narrativo options" ON video_guion_narrativo_options
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM videos 
            WHERE videos.id = video_guion_narrativo_options.video_id 
            AND videos.user_id = COALESCE(auth.uid()::text, '')
        )
    );

CREATE POLICY "Users can update their own video guion narrativo options" ON video_guion_narrativo_options
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM videos 
            WHERE videos.id = video_guion_narrativo_options.video_id 
            AND videos.user_id = COALESCE(auth.uid()::text, '')
        )
    );

CREATE POLICY "Users can delete their own video guion narrativo options" ON video_guion_narrativo_options
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM videos 
            WHERE videos.id = video_guion_narrativo_options.video_id 
            AND videos.user_id = COALESCE(auth.uid()::text, '')
        )
    );

-- Verificar que la tabla se creó correctamente
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'video_guion_narrativo_options') THEN
        RAISE NOTICE '✅ Tabla video_guion_narrativo_options creada exitosamente';
    ELSE
        RAISE NOTICE '❌ Error al crear la tabla';
    END IF;
END $$;

-- Mostrar estructura de la tabla
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'video_guion_narrativo_options'
ORDER BY ordinal_position;
