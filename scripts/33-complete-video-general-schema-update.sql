-- Complete schema update for video_general_options table
-- This script ensures all fields are present and properly typed

-- First, let's check the current structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'video_general_options' 
ORDER BY ordinal_position;

-- Add missing columns if they don't exist
DO $$ 
BEGIN
    -- Add ubicacion_general if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'video_general_options' 
                   AND column_name = 'ubicacion_general') THEN
        ALTER TABLE video_general_options ADD COLUMN ubicacion_general TEXT;
    END IF;
    
    -- Add formato_narrativo if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'video_general_options' 
                   AND column_name = 'formato_narrativo') THEN
        ALTER TABLE video_general_options ADD COLUMN formato_narrativo TEXT;
    END IF;
    
    -- Ensure duracion_total exists (calculated field)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'video_general_options' 
                   AND column_name = 'duracion_total') THEN
        ALTER TABLE video_general_options ADD COLUMN duracion_total TEXT;
    END IF;
END $$;

-- Verify the final structure
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'video_general_options' 
ORDER BY ordinal_position;

-- Create an index for better performance on commonly queried fields
CREATE INDEX IF NOT EXISTS idx_video_general_options_video_id ON video_general_options(video_id);
CREATE INDEX IF NOT EXISTS idx_video_general_options_formato_narrativo ON video_general_options(formato_narrativo);
CREATE INDEX IF NOT EXISTS idx_video_general_options_ubicacion_general ON video_general_options(ubicacion_general);

SELECT 'Video general options schema updated successfully' as result;
