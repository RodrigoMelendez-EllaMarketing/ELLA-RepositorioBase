-- Agregar el campo ubicacion_general a la tabla video_general_options
ALTER TABLE video_general_options 
ADD COLUMN ubicacion_general TEXT;

-- Verificar que el campo se agregó correctamente
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'video_general_options' 
AND column_name = 'ubicacion_general';

-- Ver la estructura completa actualizada
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'video_general_options' 
ORDER BY ordinal_position;
