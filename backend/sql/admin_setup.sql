CREATE TABLE IF NOT EXISTS public.admin (
    id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
    name text NOT NULL,
    email text NOT NULL UNIQUE,
    phone text,
    img text,
    address text,
    latitude double precision,
    longitude double precision,
    last_modified timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin
    ADD COLUMN IF NOT EXISTS name text,
    ADD COLUMN IF NOT EXISTS email text,
    ADD COLUMN IF NOT EXISTS phone text,
    ADD COLUMN IF NOT EXISTS img text,
    ADD COLUMN IF NOT EXISTS address text,
    ADD COLUMN IF NOT EXISTS latitude double precision,
    ADD COLUMN IF NOT EXISTS longitude double precision,
    ADD COLUMN IF NOT EXISTS last_modified timestamptz NOT NULL DEFAULT now();

UPDATE public.admin AS admin_profile
SET
    name = COALESCE(admin_profile.name, auth_user.raw_user_meta_data ->> 'full_name', 'Admin'),
    email = COALESCE(admin_profile.email, auth_user.email)
FROM auth.users AS auth_user
WHERE admin_profile.id = auth_user.id;

ALTER TABLE public.pharmacy
    ADD COLUMN IF NOT EXISTS admin_disabled boolean NOT NULL DEFAULT false;

ALTER TABLE public.admin ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS admin_read_own_profile ON public.admin;
CREATE POLICY admin_read_own_profile
    ON public.admin
    FOR SELECT
    TO authenticated
    USING (
        id = auth.uid()
        AND (auth.jwt() -> 'app_metadata' ->> 'account_type') = 'admin'
    );

DROP POLICY IF EXISTS admin_update_own_profile ON public.admin;
CREATE POLICY admin_update_own_profile
    ON public.admin
    FOR UPDATE
    TO authenticated
    USING (
        id = auth.uid()
        AND (auth.jwt() -> 'app_metadata' ->> 'account_type') = 'admin'
    )
    WITH CHECK (
        id = auth.uid()
        AND (auth.jwt() -> 'app_metadata' ->> 'account_type') = 'admin'
    );

CREATE OR REPLACE FUNCTION public.admin_delete_request(p_request_id bigint)
RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
    deleted_request_id bigint;
BEGIN
    PERFORM 1 FROM public.request WHERE id = p_request_id FOR UPDATE;
    IF NOT FOUND THEN
        RETURN false;
    END IF;

    DELETE FROM public.response WHERE request_id = p_request_id;
    DELETE FROM public.request
    WHERE id = p_request_id
    RETURNING id INTO deleted_request_id;

    RETURN deleted_request_id IS NOT NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_delete_request(bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_delete_request(bigint) TO service_role;

CREATE OR REPLACE FUNCTION public.admin_delete_pharmacy(p_pharmacy_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
    deleted_pharmacy_id uuid;
BEGIN
    PERFORM 1 FROM public.pharmacy WHERE id = p_pharmacy_id FOR UPDATE;
    IF NOT FOUND THEN
        RETURN false;
    END IF;

    DELETE FROM public.response WHERE pharmacy_id = p_pharmacy_id;
    DELETE FROM public.pharmacy
    WHERE id = p_pharmacy_id
    RETURNING id INTO deleted_pharmacy_id;

    RETURN deleted_pharmacy_id IS NOT NULL;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_delete_pharmacy(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_delete_pharmacy(uuid) TO service_role;

NOTIFY pgrst, 'reload schema';
