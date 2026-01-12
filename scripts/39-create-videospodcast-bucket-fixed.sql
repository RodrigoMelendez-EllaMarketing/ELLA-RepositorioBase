-- Script para crear y configurar el bucket 'videospodcast' en Supabase Storage
-- Este script es compatible con todas las versiones de Supabase

-- Crear el bucket 'videospodcast' si no existe
DO $$
BEGIN
    -- Intentar insertar el bucket, ignorar si ya existe
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES (
        'videospodcast', 
        'videospodcast', 
        true, 
        524288000, -- 500MB en bytes
        ARRAY['video/mp4', 'video/mov', 'video/avi', 'video/webm', 'audio/mp3', 'audio/wav', 'audio/m4a']
    )
    ON CONFLICT (id) DO NOTHING;
    
    RAISE NOTICE 'Bucket videospodcast creado o ya existe';
EXCEPTION
    WHEN others THEN
        RAISE NOTICE 'Error al crear bucket: %', SQLERRM;
END $$;

-- Verificar que el bucket fue creado
SELECT 
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types,
    created_at
FROM storage.buckets 
WHERE name = 'videospodcast';

-- Crear políticas de acceso usando las funciones de Supabase
-- Política para permitir lectura pública
DROP POLICY IF EXISTS "Public read access for videospodcast" ON storage.objects;
CREATE POLICY "Public read access for videospodcast"
ON storage.objects FOR SELECT
USING (bucket_id = 'videospodcast');

-- Política para permitir subida a usuarios autenticados
DROP POLICY IF EXISTS "Authenticated users can upload to videospodcast" ON storage.objects;
CREATE POLICY "Authenticated users can upload to videospodcast"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id = 'videospodcast' 
    AND auth.role() = 'authenticated'
);

-- Política para permitir actualización de archivos propios
DROP POLICY IF EXISTS "Users can update own files in videospodcast" ON storage.objects;
CREATE POLICY "Users can update own files in videospodcast"
ON storage.objects FOR UPDATE
USING (
    bucket_id = 'videospodcast' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Política para permitir eliminación de archivos propios
DROP POLICY IF EXISTS "Users can delete own files in videospodcast" ON storage.objects;
CREATE POLICY "Users can delete own files in videospodcast"
ON storage.objects FOR DELETE
USING (
    bucket_id = 'videospodcast' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Verificar las políticas creadas
SELECT 
    schemaname,
    tablename,
    policyname,
    permissive,
    roles,
    cmd,
    qual,
    with_check
FROM pg_policies 
WHERE tablename = 'objects' 
AND schemaname = 'storage'
AND policyname LIKE '%videospodcast%';

-- Mensaje de confirmación
SELECT 'Bucket videospodcast configurado correctamente con políticas de seguridad' as status;
