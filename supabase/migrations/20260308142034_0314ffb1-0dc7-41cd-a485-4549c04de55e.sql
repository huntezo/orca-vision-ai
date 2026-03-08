
CREATE TABLE public.upgrade_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  tenant_id uuid NOT NULL REFERENCES public.tenants(id) ON DELETE CASCADE,
  feature_key text NOT NULL,
  message text,
  status text NOT NULL DEFAULT 'pending',
  reviewed_by uuid,
  reviewed_at timestamp with time zone,
  reviewer_note text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.upgrade_requests ENABLE ROW LEVEL SECURITY;

-- Users can create their own requests
CREATE POLICY "Users create own upgrade requests"
  ON public.upgrade_requests FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Users can view their own requests
CREATE POLICY "Users view own upgrade requests"
  ON public.upgrade_requests FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Tenant admins/owners can view requests for their tenant
CREATE POLICY "Tenant admins view tenant requests"
  ON public.upgrade_requests FOR SELECT TO authenticated
  USING (
    tenant_id IN (
      SELECT tm.tenant_id FROM public.tenant_members tm
      WHERE tm.user_id = auth.uid() AND (tm.role = 'admin' OR tm.is_owner = true)
    )
  );

-- Tenant admins/owners can update requests for their tenant
CREATE POLICY "Tenant admins update tenant requests"
  ON public.upgrade_requests FOR UPDATE TO authenticated
  USING (
    tenant_id IN (
      SELECT tm.tenant_id FROM public.tenant_members tm
      WHERE tm.user_id = auth.uid() AND (tm.role = 'admin' OR tm.is_owner = true)
    )
  );

-- Super admins manage all
CREATE POLICY "Super admins manage upgrade requests"
  ON public.upgrade_requests FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'super_admin'))
  WITH CHECK (has_role(auth.uid(), 'super_admin'));

-- Trigger for updated_at
CREATE TRIGGER update_upgrade_requests_updated_at
  BEFORE UPDATE ON public.upgrade_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
