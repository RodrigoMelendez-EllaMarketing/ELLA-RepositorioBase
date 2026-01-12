-- Crear tabla de opciones para videos generales
CREATE TABLE IF NOT EXISTS video_general_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    topic TEXT NOT NULL,
    hook TEXT NOT NULL,
    format VARCHAR(100) NOT NULL,
    sources TEXT NOT NULL,
    restricted_words TEXT,
    duration VARCHAR(50) NOT NULL,
    banned_topics TEXT,
    keywords TEXT,
    ai_voice_over VARCHAR(50) NOT NULL,
    subtitles VARCHAR(50) NOT NULL,
    b_roll VARCHAR(50) NOT NULL,
    typography VARCHAR(100),
    typography_source VARCHAR(100),
    music_source VARCHAR(100),
    b_roll_source TEXT,
    effects_source VARCHAR(100),
    transitions_source VARCHAR(100),
    sound_effects_source VARCHAR(100),
    stickers_source VARCHAR(100),
    emojis_source VARCHAR(100),
    subtitles_source VARCHAR(100),
    texts_source VARCHAR(100),
    licenses TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear tabla de opciones para videos de cliente
CREATE TABLE IF NOT EXISTS video_client_options (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    hook TEXT NOT NULL,
    b_roll VARCHAR(50) NOT NULL,
    subtitles VARCHAR(50) NOT NULL,
    language VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear índices
CREATE INDEX IF NOT EXISTS idx_video_general_options_video_id ON video_general_options(video_id);
CREATE INDEX IF NOT EXISTS idx_video_client_options_video_id ON video_client_options(video_id);

-- Triggers para actualizar updated_at
CREATE TRIGGER update_video_general_options_updated_at 
    BEFORE UPDATE ON video_general_options 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_video_client_options_updated_at 
    BEFORE UPDATE ON video_client_options 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

SELECT 'Tablas de opciones de video creadas exitosamente' as resultado;
