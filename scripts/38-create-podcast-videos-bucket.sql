-- Script para crear el bucket de videos de podcast en Supabase Storage
-- Este script debe ejecutarse en el SQL Editor de Supabase

-- Crear el bucket para videos de podcast
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'podcast-videos',
  'podcast-videos',
  true,
  524288000, -- 500MB en bytes
  ARRAY['video/mp4', 'video/mov', 'video/avi', 'video/webm', 'audio/mp3', 'audio/wav', 'audio/m4a']
)
ON CONFLICT (id) DO NOTHING;

-- Crear política para permitir que los usuarios suban archivos
CREATE POLICY "Users can upload podcast videos" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'podcast-videos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Crear política para permitir que los usuarios vean sus propios archivos
CREATE POLICY "Users can view own podcast videos" ON storage.objects
FOR SELECT USING (
  bucket_id = 'podcast-videos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Crear política para permitir que los usuarios eliminen sus propios archivos
CREATE POLICY "Users can delete own podcast videos" ON storage.objects
FOR DELETE USING (
  bucket_id = 'podcast-videos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Verificar que el bucket se creó correctamente
SELECT * FROM storage.buckets WHERE id = 'podcast-videos';
