-- Script final para establecer la estructura correcta de la base de datos
-- con relaciones apropiadas y eliminando tablas innecesarias

-- 1. Eliminar tabla files y sus dependencias
DROP TABLE IF EXISTS files CASCADE;

-- 2. Verificar y corregir la estructura de la tabla users
-- Asegurar que users tenga la estructura correcta
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_pkey CASCADE;
ALTER TABLE users ADD CONSTRAINT users_pkey PRIMARY KEY (id);

-- Verificar campos esenciales en users
ALTER TABLE users ADD COLUMN IF NOT EXISTS id UUID PRIMARY KEY DEFAULT gen_random_uuid();
ALTER TABLE users ADD COLUMN IF NOT EXISTS username TEXT NOT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS password TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT True;
ALTER TABLE users ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- 3. Verificar y corregir la estructura de la tabla videos
-- Eliminar constraint anterior si existe
ALTER TABLE videos DROP CONSTRAINT IF EXISTS videos_user_id_fkey;
ALTER TABLE videos DROP CONSTRAINT IF EXISTS videos_type_check;
ALTER TABLE videos DROP CONSTRAINT IF EXISTS videos_status_check;

-- Asegurar campos esenciales en videos
ALTER TABLE videos ADD COLUMN IF NOT EXISTS id UUID PRIMARY KEY DEFAULT gen_random_uuid();
ALTER TABLE videos ADD COLUMN IF NOT EXISTS user_id UUID NOT NULL;
ALTER TABLE videos ADD COLUMN IF NOT EXISTS title TEXT NOT NULL;
ALTER TABLE videos ADD COLUMN IF NOT EXISTS url TEXT;
ALTER TABLE videos ADD COLUMN IF NOT EXISTS type TEXT NOT NULL;
ALTER TABLE videos ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';
ALTER TABLE videos ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
ALTER TABLE videos ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- 4. Establecer la relación foreign key entre videos y users
ALTER TABLE videos 
ADD CONSTRAINT videos_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE;

-- 5. Agregar constraints para type y status
ALTER TABLE videos 
ADD CONSTRAINT videos_type_check 
CHECK (type IN ('general', 'podcast', 'guion_narrativo', 'noticias'));

ALTER TABLE videos 
ADD CONSTRAINT videos_status_check 
CHECK (status IN ('pending', 'processing', 'completed', 'ready', 'error'));

-- 6. Crear índices para optimizar consultas
CREATE INDEX IF NOT EXISTS idx_videos_user_id ON videos(user_id);
CREATE INDEX IF NOT EXISTS idx_videos_type ON videos(type);
CREATE INDEX IF NOT EXISTS idx_videos_status ON videos(status);
CREATE INDEX IF NOT EXISTS idx_videos_created_at ON videos(created_at);

-- 7. Verificar que las tablas de opciones tengan las foreign keys correctas
-- video_general_options
ALTER TABLE video_general_options DROP CONSTRAINT IF EXISTS video_general_options_video_id_fkey;
ALTER TABLE video_general_options 
ADD CONSTRAINT video_general_options_video_id_fkey 
FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE;

-- video_podcast_options
ALTER TABLE video_podcast_options DROP CONSTRAINT IF EXISTS video_podcast_options_video_id_fkey;
ALTER TABLE video_podcast_options 
ADD CONSTRAINT video_podcast_options_video_id_fkey 
FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE;

-- video_guion_narrativo_options
ALTER TABLE video_guion_narrativo_options DROP CONSTRAINT IF EXISTS video_guion_narrativo_options_video_id_fkey;
ALTER TABLE video_guion_narrativo_options 
ADD CONSTRAINT video_guion_narrativo_options_video_id_fkey 
FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE;

-- video_noticias_options (si existe)
ALTER TABLE video_noticias_options DROP CONSTRAINT IF EXISTS video_noticias_options_video_id_fkey;
ALTER TABLE video_noticias_options 
ADD CONSTRAINT video_noticias_options_video_id_fkey 
FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE;

-- 8. Limpiar datos huérfanos
DELETE FROM video_general_options WHERE video_id NOT IN (SELECT id FROM videos);
DELETE FROM video_podcast_options WHERE video_id NOT IN (SELECT id FROM videos);
DELETE FROM video_guion_narrativo_options WHERE video_id NOT IN (SELECT id FROM videos);

-- 9. Verificar la estructura final
DO $$
BEGIN
    RAISE NOTICE '✅ Estructura de base de datos finalizada';
    RAISE NOTICE '🔗 Relación users -> videos establecida';
    RAISE NOTICE '📋 Campo type en videos configurado';
    RAISE NOTICE '🗑️ Tabla files eliminada';
    RAISE NOTICE '🔍 Índices creados para optimización';
END $$;

-- 10. Mostrar resumen de la estructura
SELECT 
    schemaname,
    tablename,
    tableowner
FROM pg_tables 
WHERE schemaname = 'public' 
    AND tablename IN ('users', 'videos', 'video_general_options', 'video_podcast_options', 'video_guion_narrativo_options', 'video_noticias_options')
ORDER BY tablename;

-- 11. Verificar foreign keys
SELECT 
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name 
FROM 
    information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
    AND tc.table_name IN ('videos', 'video_general_options', 'video_podcast_options', 'video_guion_narrativo_options');
