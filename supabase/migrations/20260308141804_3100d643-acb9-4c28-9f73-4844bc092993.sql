
DROP POLICY IF EXISTS "Users view own invites" ON public.tenant_invites;

-- Create a security definer function to get user email
CREATE OR REPLACE FUNCTION public.get_user_email(_user_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT email FROM auth.users WHERE id = _user_id
$$;

-- Recreate policy using the security definer function
CREATE POLICY "Users view own invites" ON public.tenant_invites
  FOR SELECT TO authenticated
  USING (email = public.get_user_email(auth.uid()));
