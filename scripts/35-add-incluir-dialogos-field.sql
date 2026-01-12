-- Agregar campo incluir_dialogos a la tabla video_general_options
-- Este campo indica si el video debe incluir diálogos o no

-- Verificar la estructura actual de la tabla
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'video_general_options' 
ORDER BY ordinal_position;

-- Agregar el campo incluir_dialogos si no existe
DO $$ 
BEGIN
    -- Add incluir_dialogos if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'video_general_options' 
                   AND column_name = 'incluir_dialogos') THEN
        ALTER TABLE video_general_options ADD COLUMN incluir_dialogos TEXT DEFAULT 'no';
        
        -- Agregar comentario para documentar el campo
        COMMENT ON COLUMN video_general_options.incluir_dialogos IS 'Indica si el video debe incluir diálogos (si/no)';
        
        RAISE NOTICE 'Campo incluir_dialogos agregado exitosamente';
    ELSE
        RAISE NOTICE 'Campo incluir_dialogos ya existe';
    END IF;
END $$;

-- Crear índice para mejor rendimiento
CREATE INDEX IF NOT EXISTS idx_video_general_options_incluir_dialogos 
ON video_general_options(incluir_dialogos);

-- Verificar que el campo se agregó correctamente
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'video_general_options' 
AND column_name = 'incluir_dialogos';

-- Mostrar estadísticas de la tabla actualizada
SELECT 
    COUNT(*) as total_records,
    COUNT(CASE WHEN incluir_dialogos = 'si' THEN 1 END) as con_dialogos,
    COUNT(CASE WHEN incluir_dialogos = 'no' THEN 1 END) as sin_dialogos,
    COUNT(CASE WHEN incluir_dialogos IS NULL THEN 1 END) as sin_definir
FROM video_general_options;

SELECT 'Campo incluir_dialogos agregado exitosamente a video_general_options' as resultado;
