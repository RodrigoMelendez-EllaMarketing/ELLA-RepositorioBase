-- Tabla principal de VIDEOS
CREATE TABLE IF NOT EXISTS videos_structure (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  topic TEXT,
  hook TEXT,
  format TEXT,
  duration TEXT,
  keywords TEXT,
  restricted_words TEXT,
  banned_topics TEXT,
  typography TEXT,
  music_source TEXT,
  b_roll_source TEXT[],  -- arreglo porque es lista
  sound_effects_source TEXT,
  ai_voice_over BOOLEAN,
  subtitles BOOLEAN,
  b_roll BOOLEAN,
  sources TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  user_id UUID,
  original_video_id UUID
);

-- Tabla de CLIPS
CREATE TABLE IF NOT EXISTS clips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  video_id UUID REFERENCES videos_structure(id) ON DELETE CASCADE,
  clip_number INTEGER NOT NULL,
  tiempo TEXT,
  descripcion_visual TEXT,
  disrupcion_aplicada TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de GUIONES (voiceover por clip)
CREATE TABLE IF NOT EXISTS guiones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clip_id UUID REFERENCES clips(id) ON DELETE CASCADE,
  texto TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de INSTRUCCIONES VISUALES
CREATE TABLE IF NOT EXISTS instrucciones_visuales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clip_id UUID REFERENCES clips(id) ON DELETE CASCADE,
  paleta TEXT,
  emocion TEXT,
  estilo TEXT,
  encuadre TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de TEXTOS EN PANTALLA
CREATE TABLE IF NOT EXISTS textos_pantalla (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clip_id UUID REFERENCES clips(id) ON DELETE CASCADE,
  texto TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de MUSICA Y SFX
CREATE TABLE IF NOT EXISTS musica_sfx (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clip_id UUID REFERENCES clips(id) ON DELETE CASCADE,
  musica TEXT,
  sfx TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de PROMPTS DE IMAGENES
CREATE TABLE IF NOT EXISTS prompts_imagenes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clip_id UUID REFERENCES clips(id) ON DELETE CASCADE,
  prompt_text TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de PROMPTS DE VIDEOS
CREATE TABLE IF NOT EXISTS prompts_videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clip_id UUID REFERENCES clips(id) ON DELETE CASCADE,
  subject TEXT,
  action TEXT,
  environment TEXT,
  lighting TEXT,
  camera TEXT,
  style TEXT,
  effects TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_clips_video_id ON clips(video_id);
CREATE INDEX IF NOT EXISTS idx_guiones_clip_id ON guiones(clip_id);
CREATE INDEX IF NOT EXISTS idx_instrucciones_visuales_clip_id ON instrucciones_visuales(clip_id);
CREATE INDEX IF NOT EXISTS idx_textos_pantalla_clip_id ON textos_pantalla(clip_id);
CREATE INDEX IF NOT EXISTS idx_musica_sfx_clip_id ON musica_sfx(clip_id);
CREATE INDEX IF NOT EXISTS idx_prompts_imagenes_clip_id ON prompts_imagenes(clip_id);
CREATE INDEX IF NOT EXISTS idx_prompts_videos_clip_id ON prompts_videos(clip_id);
