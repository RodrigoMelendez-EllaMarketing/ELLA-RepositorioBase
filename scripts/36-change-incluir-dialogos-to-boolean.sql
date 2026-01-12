-- Cambiar el campo incluir_dialogos de TEXT a BOOLEAN
-- Este script convierte los valores existentes y cambia el tipo de dato

-- Verificar la estructura actual
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'video_general_options' 
AND column_name = 'incluir_dialogos';

-- Actualizar valores existentes antes del cambio de tipo
-- Convertir 'si' a true, 'no' a false, y NULL a false
UPDATE video_general_options 
SET incluir_dialogos = CASE 
    WHEN incluir_dialogos = 'si' THEN 'true'
    WHEN incluir_dialogos = 'no' THEN 'false'
    ELSE 'false'
END
WHERE incluir_dialogos IS NOT NULL;

-- Establecer valores NULL como false
UPDATE video_general_options 
SET incluir_dialogos = 'false'
WHERE incluir_dialogos IS NULL;

-- Cambiar el tipo de dato a BOOLEAN
ALTER TABLE video_general_options 
ALTER COLUMN incluir_dialogos TYPE BOOLEAN 
USING incluir_dialogos::boolean;

-- Establecer valor por defecto
ALTER TABLE video_general_options 
ALTER COLUMN incluir_dialogos SET DEFAULT false;

-- Agregar constraint NOT NULL
ALTER TABLE video_general_options 
ALTER COLUMN incluir_dialogos SET NOT NULL;

-- Actualizar el comentario
COMMENT ON COLUMN video_general_options.incluir_dialogos IS 'Indica si el video debe incluir diálogos (true/false)';

-- Recrear el índice
DROP INDEX IF EXISTS idx_video_general_options_incluir_dialogos;
CREATE INDEX idx_video_general_options_incluir_dialogos 
ON video_general_options(incluir_dialogos);

-- Verificar el cambio
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'video_general_options' 
AND column_name = 'incluir_dialogos';

-- Mostrar estadísticas actualizadas
SELECT 
    COUNT(*) as total_records,
    COUNT(CASE WHEN incluir_dialogos = true THEN 1 END) as con_dialogos,
    COUNT(CASE WHEN incluir_dialogos = false THEN 1 END) as sin_dialogos
FROM video_general_options;

SELECT 'Campo incluir_dialogos cambiado exitosamente a BOOLEAN' as resultado;
