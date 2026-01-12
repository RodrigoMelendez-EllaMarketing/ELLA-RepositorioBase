-- Cambiar el tipo de dato de duracion_total de integer a text
-- para permitir valores como "30 segundos", "1 minuto", etc.

ALTER TABLE video_general_options 
ALTER COLUMN duracion_total TYPE TEXT;

-- Actualizar cualquier valor existente que pueda estar como número
UPDATE video_general_options 
SET duracion_total = duracion_total || ' segundos' 
WHERE duracion_total IS NOT NULL 
AND duracion_total ~ '^[0-9]+$';
