-- Agregar el campo formato_narrativo a la tabla video_general_options
ALTER TABLE video_general_options 
ADD COLUMN formato_narrativo TEXT;

-- Verificar que se agregó correctamente
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'video_general_options' 
AND column_name = 'formato_narrativo';

-- Mostrar la estructura completa de la tabla actualizada
\d video_general_options;

-- Mensaje de confirmación
SELECT 'Campo formato_narrativo agregado exitosamente a video_general_options' as resultado;
