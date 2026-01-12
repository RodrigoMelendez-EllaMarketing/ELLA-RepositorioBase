import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Función helper para validar autenticación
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
    const { url_imagen } = await request.json()

    if (!url_imagen) {
      return NextResponse.json(
        { success: false, error: 'La URL de la imagen es requerida' },
        { status: 400 }
      )
    }

    console.log('PUT /api/notes/[id]/update-image', {
      id,
      user: user.id,
      token,
    });

    // Buscar registro existente por ID
    const { data: byId, error: byIdError } = await supabase
      .from('video_noticias_options')
      .select('*')
      .eq('id', id);

    console.log('byId:', byId, 'byIdError:', byIdError);

    let result;

    if (byId && byId.length > 0) {
      // Actualizar por ID
      result = await supabase
        .from('video_noticias_options')
        .update({ url_imagen, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
    } else {
      // No existe la opción, error explícito
      console.log('No se encontró la opción de nota para actualizar.');
      return NextResponse.json(
        { success: false, error: 'No se encontró la opción de nota para actualizar.' },
        { status: 404 }
      )
    }

    if (result.error) {
      return NextResponse.json(
        { success: false, error: `Error: ${result.error.message}` },
        { status: 500 }
      )
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Imagen actualizada correctamente',
      data: result.data
    })

  } catch (error) {
    console.error('Error actualizando imagen:', error)
    return NextResponse.json(
      { success: false, error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
