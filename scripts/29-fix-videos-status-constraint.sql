-- Eliminar la restricción actual si existe
ALTER TABLE videos DROP CONSTRAINT IF EXISTS videos_status_check;

-- Crear una nueva restricción que permita los valores correctos
ALTER TABLE videos 
ADD CONSTRAINT videos_status_check 
CHECK (status IN ('processing', 'ready', 'failed', 'pending', 'completed'));

-- Verificar que la restricción se creó correctamente
SELECT 
    conname as constraint_name,
    pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'videos'::regclass 
AND conname = 'videos_status_check';
