-- Script alternativo: Deshabilitar RLS temporalmente para evitar problemas
-- (Usar solo si el script anterior sigue fallando)

-- Deshabilitar RLS en la tabla video_guion_narrativo_options
ALTER TABLE video_guion_narrativo_options DISABLE ROW LEVEL SECURITY;

-- Eliminar todas las políticas
DROP POLICY IF EXISTS "Users can view their own video guion narrativo options" ON video_guion_narrativo_options;
DROP POLICY IF EXISTS "Users can insert their own video guion narrativo options" ON video_guion_narrativo_options;
DROP POLICY IF EXISTS "Users can update their own video guion narrativo options" ON video_guion_narrativo_options;
DROP POLICY IF EXISTS "Users can delete their own video guion narrativo options" ON video_guion_narrativo_options;

-- Verificar que RLS está deshabilitado
SELECT 
    schemaname,
    tablename,
    rowsecurity
FROM pg_tables 
WHERE tablename = 'video_guion_narrativo_options';

DO $$
BEGIN
    RAISE NOTICE '⚠️  RLS deshabilitado para video_guion_narrativo_options';
    RAISE NOTICE '📋 La tabla está lista para usar sin restricciones de seguridad';
    RAISE NOTICE '🔧 Puedes habilitar RLS más tarde cuando sea necesario';
END $$;
