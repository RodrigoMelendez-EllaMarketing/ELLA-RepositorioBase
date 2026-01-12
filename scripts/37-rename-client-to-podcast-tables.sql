-- Renombrar tabla video_client_options a video_podcast_options
ALTER TABLE video_client_options RENAME TO video_podcast_options;

-- Actualizar el tipo de video de 'client' a 'podcast' en la tabla videos
UPDATE videos SET type = 'podcast' WHERE type = 'client';

-- Verificar los cambios
SELECT 'Tabla renombrada correctamente' as status;
SELECT COUNT(*) as videos_podcast FROM videos WHERE type = 'podcast';
SELECT COUNT(*) as opciones_podcast FROM video_podcast_options;
