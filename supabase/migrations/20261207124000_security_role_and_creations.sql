-- Only owners, or members with edit_roles whose own permissions cover the new role, may change a member's role.
CREATE OR REPLACE FUNCTION public.guard_member_role_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  uid uuid := auth.uid();
  new_perms jsonb;
  my_perms jsonb;
BEGIN
  IF NEW.role_id IS NOT DISTINCT FROM OLD.role_id THEN RETURN NEW; END IF;
  IF uid IS NULL THEN RETURN NEW; END IF; -- server-side jobs
  IF public.is_workspace_owner(NEW.workspace_id) THEN RETURN NEW; END IF;
  IF NOT public.has_workspace_permission(NEW.workspace_id, 'edit_roles') THEN
    RAISE EXCEPTION 'not_allowed_to_change_roles';
  END IF;
  IF NEW.user_id = uid THEN RAISE EXCEPTION 'cannot_change_own_role'; END IF;
  IF NEW.role_id IS NULL THEN RETURN NEW; END IF;
  SELECT COALESCE(permissions, '[]'::jsonb) INTO new_perms
    FROM public.workspace_roles WHERE id = NEW.role_id AND workspace_id = NEW.workspace_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'role_not_in_workspace'; END IF;
  SELECT COALESCE(jsonb_agg(DISTINCT p), '[]'::jsonb) INTO my_perms FROM (
    SELECT jsonb_array_elements_text(COALESCE(wr.permissions, '[]'::jsonb)) AS p
      FROM public.workspace_members wm JOIN public.workspace_roles wr ON wr.id = wm.role_id
     WHERE wm.workspace_id = NEW.workspace_id AND wm.user_id = uid
    UNION
    SELECT wp.permission FROM public.workspace_permissions wp
      JOIN public.workspace_members wm ON wm.id = wp.member_id
     WHERE wm.workspace_id = NEW.workspace_id AND wm.user_id = uid
  ) s;
  IF NOT (my_perms @> new_perms) THEN RAISE EXCEPTION 'role_exceeds_your_permissions'; END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS guard_member_role_change ON public.workspace_members;
CREATE TRIGGER guard_member_role_change BEFORE UPDATE OF role_id ON public.workspace_members
  FOR EACH ROW EXECUTE FUNCTION public.guard_member_role_change();

-- Creations files: only files attached to a published creation (or staff) are readable.
DROP POLICY IF EXISTS "Anyone can read creations files" ON storage.objects;
DROP POLICY IF EXISTS "Read files of published creations" ON storage.objects;
CREATE POLICY "Read files of published creations" ON storage.objects FOR SELECT TO anon, authenticated
USING (
  bucket_id = 'creations' AND (
    public.is_fluxcore_staff()
    OR EXISTS (SELECT 1 FROM public.creations c
               WHERE c.published = true AND (c.image_path = storage.objects.name OR c.file_path = storage.objects.name))
  )
);
