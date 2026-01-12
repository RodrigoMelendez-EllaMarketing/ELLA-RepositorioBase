-- Crear tabla de prompts de imágenes
CREATE TABLE IF NOT EXISTS prompts_imagenes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clip_id UUID NOT NULL REFERENCES clips(id) ON DELETE CASCADE,
    prompt_text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear tabla de prompts de videos
CREATE TABLE IF NOT EXISTS prompts_videos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    clip_id UUID NOT NULL REFERENCES clips(id) ON DELETE CASCADE,
    subject TEXT,
    action TEXT,
    environment TEXT,
    lighting TEXT,
    camera TEXT,
    style TEXT,
    effects TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear índices
CREATE INDEX IF NOT EXISTS idx_prompts_imagenes_clip_id ON prompts_imagenes(clip_id);
CREATE INDEX IF NOT EXISTS idx_prompts_videos_clip_id ON prompts_videos(clip_id);

SELECT 'Tablas de prompts creadas exitosamente' as resultado;
