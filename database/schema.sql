
-- TaskFlow Database Schema
-- PostgreSQL / Supabase

-- 1. PROFILES TABLE
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT DEFAULT 'User',
    role TEXT DEFAULT 'member'
        CHECK (role IN ('admin', 'manager', 'member')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. PROJECTS TABLE
CREATE TABLE public.projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'active'
        CHECK (status IN ('active', 'completed', 'on_hold')),
    created_by UUID REFERENCES public.profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TASKS TABLE
CREATE TABLE public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    project_id UUID NOT NULL
        REFERENCES public.projects(id) ON DELETE CASCADE,
    assigned_to UUID
        REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_by UUID REFERENCES public.profiles(id),
    status TEXT DEFAULT 'pending'
        CHECK (status IN ('pending', 'in_progress', 'completed')),
    due_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. AUTOMATIC PROFILE CREATION
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.profiles (id, full_name, role)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data ->> 'full_name', 'User'),
        'member'
    );

    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- 5. ROLE HELPER FUNCTION
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
    SELECT role
    FROM public.profiles
    WHERE id = auth.uid();
$$;

-- 6. ENABLE ROW LEVEL SECURITY
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- 7. PROFILE POLICIES
CREATE POLICY "Users can view own profile or admin"
ON public.profiles
FOR SELECT
TO authenticated
USING (
    id = auth.uid()
    OR public.get_user_role() = 'admin'
);

CREATE POLICY "Admins can update profiles"
ON public.profiles
FOR UPDATE
TO authenticated
USING (public.get_user_role() = 'admin')
WITH CHECK (public.get_user_role() = 'admin');

CREATE POLICY "Managers can view team profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (
    public.get_user_role() IN ('admin', 'manager')
);

-- 8. PROJECT POLICIES
CREATE POLICY "Authenticated users can view projects"
ON public.projects
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Managers can create projects"
ON public.projects
FOR INSERT
TO authenticated
WITH CHECK (
    public.get_user_role() IN ('admin', 'manager')
);

CREATE POLICY "Managers can update projects"
ON public.projects
FOR UPDATE
TO authenticated
USING (
    public.get_user_role() IN ('admin', 'manager')
)
WITH CHECK (
    public.get_user_role() IN ('admin', 'manager')
);

CREATE POLICY "Managers can delete projects"
ON public.projects
FOR DELETE
TO authenticated
USING (
    public.get_user_role() IN ('admin', 'manager')
);

-- 9. TASK POLICIES
CREATE POLICY "Managers can view all tasks"
ON public.tasks
FOR SELECT
TO authenticated
USING (
    public.get_user_role() IN ('admin', 'manager')
);

CREATE POLICY "Members can view assigned tasks"
ON public.tasks
FOR SELECT
TO authenticated
USING (assigned_to = auth.uid());

CREATE POLICY "Managers can create tasks"
ON public.tasks
FOR INSERT
TO authenticated
WITH CHECK (
    public.get_user_role() IN ('admin', 'manager')
);

CREATE POLICY "Managers can update tasks"
ON public.tasks
FOR UPDATE
TO authenticated
USING (
    public.get_user_role() IN ('admin', 'manager')
)
WITH CHECK (
    public.get_user_role() IN ('admin', 'manager')
);

CREATE POLICY "Managers can delete tasks"
ON public.tasks
FOR DELETE
TO authenticated
USING (
    public.get_user_role() IN ('admin', 'manager')
);

CREATE POLICY "Members can update assigned tasks"
ON public.tasks
FOR UPDATE
TO authenticated
USING (assigned_to = auth.uid())
WITH CHECK (assigned_to = auth.uid());

-- 10. TABLE PERMISSIONS
GRANT USAGE ON SCHEMA public TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.profiles TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.projects TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE
ON public.tasks TO authenticated;

GRANT EXECUTE ON FUNCTION public.get_user_role()
TO authenticated;
