-- Habilitar Row Level Security (RLS) en las tablas principales
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_general_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_client_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE files ENABLE ROW LEVEL SECURITY;
ALTER TABLE social ENABLE ROW LEVEL SECURITY;
ALTER TABLE videos_structure ENABLE ROW LEVEL SECURITY;

-- Crear políticas básicas (puedes ajustarlas según tus necesidades)
-- Política para usuarios: pueden ver y editar sus propios datos
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid()::text = id::text);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid()::text = id::text);

-- Política para videos: usuarios pueden ver y editar sus propios videos
CREATE POLICY "Users can view own videos" ON videos
    FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can insert own videos" ON videos
    FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can update own videos" ON videos
    FOR UPDATE USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can delete own videos" ON videos
    FOR DELETE USING (auth.uid()::text = user_id::text);

-- Nota: Para desarrollo, puedes deshabilitar RLS temporalmente con:
-- ALTER TABLE table_name DISABLE ROW LEVEL SECURITY;

SELECT 'Row Level Security configurado exitosamente' as resultado;
