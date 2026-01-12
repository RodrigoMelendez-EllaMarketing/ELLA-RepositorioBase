-- Verificar la restricción actual del campo status
SELECT 
    conname as constraint_name,
    pg_get_constraintdef(oid) as constraint_definition
FROM pg_constraint 
WHERE conrelid = 'videos'::regclass 
AND conname LIKE '%status%';

-- Ver la estructura actual de la tabla videos
\d videos;

-- Verificar valores actuales de status en la tabla
SELECT DISTINCT status, COUNT(*) 
FROM videos 
GROUP BY status;
