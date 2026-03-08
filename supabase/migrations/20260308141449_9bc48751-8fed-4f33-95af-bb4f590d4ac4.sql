
ALTER TABLE public.tenant_invites DROP CONSTRAINT IF EXISTS tenant_invites_invited_by_fkey;
ALTER TABLE public.tenant_invites ALTER COLUMN invited_by TYPE uuid;
