-- Add new columns to video_podcast_options table for file information
DO $$ 
BEGIN
    -- Add file_url column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'video_podcast_options' 
                   AND column_name = 'file_url') THEN
        ALTER TABLE video_podcast_options ADD COLUMN file_url TEXT;
        RAISE NOTICE 'Added file_url column to video_podcast_options';
    ELSE
        RAISE NOTICE 'file_url column already exists in video_podcast_options';
    END IF;

    -- Add file_path column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'video_podcast_options' 
                   AND column_name = 'file_path') THEN
        ALTER TABLE video_podcast_options ADD COLUMN file_path TEXT;
        RAISE NOTICE 'Added file_path column to video_podcast_options';
    ELSE
        RAISE NOTICE 'file_path column already exists in video_podcast_options';
    END IF;

    -- Add file_name column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'video_podcast_options' 
                   AND column_name = 'file_name') THEN
        ALTER TABLE video_podcast_options ADD COLUMN file_name TEXT;
        RAISE NOTICE 'Added file_name column to video_podcast_options';
    ELSE
        RAISE NOTICE 'file_name column already exists in video_podcast_options';
    END IF;

    -- Add file_size column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'video_podcast_options' 
                   AND column_name = 'file_size') THEN
        ALTER TABLE video_podcast_options ADD COLUMN file_size BIGINT;
        RAISE NOTICE 'Added file_size column to video_podcast_options';
    ELSE
        RAISE NOTICE 'file_size column already exists in video_podcast_options';
    END IF;

    -- Add file_type column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'video_podcast_options' 
                   AND column_name = 'file_type') THEN
        ALTER TABLE video_podcast_options ADD COLUMN file_type TEXT;
        RAISE NOTICE 'Added file_type column to video_podcast_options';
    ELSE
        RAISE NOTICE 'file_type column already exists in video_podcast_options';
    END IF;

    -- Add visual_style column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'video_podcast_options' 
                   AND column_name = 'visual_style') THEN
        ALTER TABLE video_podcast_options ADD COLUMN visual_style TEXT;
        RAISE NOTICE 'Added visual_style column to video_podcast_options';
    ELSE
        RAISE NOTICE 'visual_style column already exists in video_podcast_options';
    END IF;

    -- Add color_palette column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'video_podcast_options' 
                   AND column_name = 'color_palette') THEN
        ALTER TABLE video_podcast_options ADD COLUMN color_palette TEXT;
        RAISE NOTICE 'Added color_palette column to video_podcast_options';
    ELSE
        RAISE NOTICE 'color_palette column already exists in video_podcast_options';
    END IF;

    -- Add show_waveform column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'video_podcast_options' 
                   AND column_name = 'show_waveform') THEN
        ALTER TABLE video_podcast_options ADD COLUMN show_waveform BOOLEAN DEFAULT true;
        RAISE NOTICE 'Added show_waveform column to video_podcast_options';
    ELSE
        RAISE NOTICE 'show_waveform column already exists in video_podcast_options';
    END IF;

    -- Add is_video_file column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'video_podcast_options' 
                   AND column_name = 'is_video_file') THEN
        ALTER TABLE video_podcast_options ADD COLUMN is_video_file BOOLEAN DEFAULT false;
        RAISE NOTICE 'Added is_video_file column to video_podcast_options';
    ELSE
        RAISE NOTICE 'is_video_file column already exists in video_podcast_options';
    END IF;

END $$;

-- Verify the table structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns 
WHERE table_name = 'video_podcast_options' 
ORDER BY ordinal_position;
