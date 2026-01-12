import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Función helper para validar autenticación y crear supabase con contexto de usuario
async function getSupabaseWithAuth(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  console.log('Authorization header:', authHeader);
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { error: 'Token de autorización requerido', status: 401 };
  }
  const token = authHeader.replace('Bearer ', '');

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    }
  );

  // Verifica usuario
  const { data: { user }, error: authError } = await supabase.auth.getUser(token);
  if (authError || !user) {
    return { error: 'Token inválido o expirado', status: 401 };
  }
  return { user, supabase, token };
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Validar autenticación y obtener supabase con contexto de usuario
    const authResult = await getSupabaseWithAuth(request);
    if ('error' in authResult) {
      return NextResponse.json(
        { success: false, error: authResult.error },
        { status: authResult.status }
      );
    }
    const { user, supabase, token } = authResult;
    const { id } = params
    const { title, content, type } = await request.json()

    if (!title || !content) {
      return NextResponse.json(
        { success: false, error: 'Título y contenido son requeridos' },
        { status: 400 }
      )
    }

    console.log('PUT /api/notes/[id]', {
      id,
      user: user.id,
      token,
      title,
      content,
      type,
    });

    // Actualizar el título en la tabla videos
    const { error: videoError } = await supabase
      .from('videos')
      .update({ 
        title: title,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)

    if (videoError) {
      console.error('Error al actualizar videos:', videoError)
      return NextResponse.json(
        { success: false, error: 'Error al actualizar el título del video' },
        { status: 500 }
      )
    }

    // Actualizar el contenido en la tabla correspondiente según el tipo
    let optionsError = null

    if (type === 'noticias') {
      // Actualizar en video_noticias_options
      const { error } = await supabase
        .from('video_noticias_options')
        .update({ 
          title: title,
          contenido_nota: content,
          updated_at: new Date().toISOString()
        })
        .eq('video_id', id)

      optionsError = error
    } else if (type === 'general') {
      // Actualizar en video_general_options
      const { error } = await supabase
        .from('video_general_options')
        .update({ 
          title: title,
          content: content,
          updated_at: new Date().toISOString()
        })
        .eq('video_id', id)

      optionsError = error
    } else if (type === 'podcast') {
      // Actualizar en video_podcast_options
      const { error } = await supabase
        .from('video_podcast_options')
        .update({ 
          title: title,
          content: content,
          updated_at: new Date().toISOString()
        })
        .eq('video_id', id)

      optionsError = error
    } else if (type === 'guion_narrativo') {
      // Actualizar en video_guion_narrativo_options
      const { error } = await supabase
        .from('video_guion_narrativo_options')
        .update({ 
          title: title,
          content: content,
          updated_at: new Date().toISOString()
        })
        .eq('video_id', id)

      optionsError = error
    }

    if (optionsError) {
      console.error('Error al actualizar opciones:', optionsError)
      return NextResponse.json(
        { success: false, error: 'Error al actualizar las opciones de la nota' },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Nota actualizada correctamente',
      data: {
        id,
        title,
        content,
        type
      }
    })

  } catch (error) {
    console.error('Error inesperado al actualizar la nota:', error)
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Validar autenticación para GET también
    const authResult = await getSupabaseWithAuth(request);
    if ('error' in authResult) {
      return NextResponse.json(
        { success: false, error: authResult.error },
        { status: authResult.status }
      );
    }

    const { id } = params

    // Obtener la nota completa
    const { data: video, error: videoError } = await supabase
      .from('videos')
      .select('*')
      .eq('id', id)
      .single()

    if (videoError || !video) {
      return NextResponse.json(
        { success: false, error: 'Nota no encontrada' },
        { status: 404 }
      )
    }

    // Obtener las opciones según el tipo
    let options = null
    let optionsError = null

    if (video.type === 'noticias') {
      const { data, error } = await supabase
        .from('video_noticias_options')
        .select('*')
        .eq('video_id', id)
        .single()
      options = data
      optionsError = error
    } else if (video.type === 'general') {
      const { data, error } = await supabase
        .from('video_general_options')
        .select('*')
        .eq('video_id', id)
        .single()
      options = data
      optionsError = error
    } else if (video.type === 'podcast') {
      const { data, error } = await supabase
        .from('video_podcast_options')
        .select('*')
        .eq('video_id', id)
        .single()
      options = data
      optionsError = error
    } else if (video.type === 'guion_narrativo') {
      const { data, error } = await supabase
        .from('video_guion_narrativo_options')
        .select('*')
        .eq('video_id', id)
        .single()
      options = data
      optionsError = error
    }

    if (optionsError && optionsError.code !== 'PGRST116') {
      console.error('Error al obtener opciones:', optionsError)
    }

    return NextResponse.json({
      success: true,
      data: {
        video,
        options
      }
    })

  } catch (error) {
    console.error('Error inesperado al obtener la nota:', error)
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
