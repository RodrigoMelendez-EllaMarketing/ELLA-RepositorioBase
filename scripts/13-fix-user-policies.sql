-- Eliminar las políticas existentes para usuarios
DROP POLICY IF EXISTS "Users can view own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;

-- Crear políticas que permitan el registro público y gestión de usuarios
-- Permitir que cualquiera pueda registrarse (INSERT público)
CREATE POLICY "Allow public user registration" ON users
    FOR INSERT 
    WITH CHECK (true);

-- Permitir que los usuarios vean solo su propio perfil
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT 
    USING (id = current_setting('app.current_user_id', true)::uuid);

-- Permitir que los usuarios actualicen solo su propio perfil  
CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE 
    USING (id = current_setting('app.current_user_id', true)::uuid);

-- Permitir que los usuarios eliminen solo su propio perfil
CREATE POLICY "Users can delete own profile" ON users
    FOR DELETE 
    USING (id = current_setting('app.current_user_id', true)::uuid);

-- Crear función para establecer el usuario actual en la sesión
CREATE OR REPLACE FUNCTION set_current_user_id(user_id uuid)
RETURNS void AS $$
BEGIN
    PERFORM set_config('app.current_user_id', user_id::text, true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
