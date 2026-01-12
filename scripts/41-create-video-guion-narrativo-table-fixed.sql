-- Crear tabla para video_guion_narrativo_options
CREATE TABLE IF NOT EXISTS video_guion_narrativo_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    personaje_principal TEXT NOT NULL,
    movimientos_personaje TEXT,
    escenario TEXT,
    angulo_camara TEXT,
    cantidad_clips INTEGER DEFAULT 5,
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

-- Crear políticas RLS con cast explícito
CREATE POLICY "Users can view their own video guion narrativo options" ON video_guion_narrativo_options
    FOR SELECT USING (
        video_id IN (
            SELECT id FROM videos WHERE user_id = auth.uid()::text
        )
    );

CREATE POLICY "Users can insert their own video guion narrativo options" ON video_guion_narrativo_options
    FOR INSERT WITH CHECK (
        video_id IN (
            SELECT id FROM videos WHERE user_id = auth.uid()::text
        )
    );

CREATE POLICY "Users can update their own video guion narrativo options" ON video_guion_narrativo_options
    FOR UPDATE USING (
        video_id IN (
            SELECT id FROM videos WHERE user_id = auth.uid()::text
        )
    );

CREATE POLICY "Users can delete their own video guion narrativo options" ON video_guion_narrativo_options
    FOR DELETE USING (
        video_id IN (
            SELECT id FROM videos WHERE user_id = auth.uid()::text
        )
    );

-- Verificar que la tabla se creó correctamente
SELECT 
    table_name,
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns 
WHERE table_name = 'video_guion_narrativo_options'
ORDER BY ordinal_position;

-- Verificar las políticas RLS
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual
FROM pg_policies 
WHERE tablename = 'video_guion_narrativo_options';

-- Mensaje de confirmación
DO $$
BEGIN
    RAISE NOTICE '✅ Tabla video_guion_narrativo_options creada exitosamente';
    RAISE NOTICE '✅ Índices creados correctamente';
    RAISE NOTICE '✅ Políticas RLS configuradas';
    RAISE NOTICE '📋 La tabla está lista para usar';
END $$;
