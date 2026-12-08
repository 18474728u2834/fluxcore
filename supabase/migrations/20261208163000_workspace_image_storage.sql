-- The bucket itself is created through the Storage API, not this migration.
CREATE POLICY "Owners read workspace images" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'webhook-images' AND EXISTS (
  SELECT 1 FROM public.workspaces w WHERE w.id::text = (storage.foldername(storage.objects.name))[1]
  AND public.is_workspace_owner(w.id)
));
CREATE POLICY "Owners upload workspace images" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'webhook-images' AND EXISTS (
  SELECT 1 FROM public.workspaces w WHERE w.id::text = (storage.foldername(storage.objects.name))[1]
  AND public.is_workspace_owner(w.id)
));
CREATE POLICY "Owners replace workspace images" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'webhook-images' AND EXISTS (
  SELECT 1 FROM public.workspaces w WHERE w.id::text = (storage.foldername(storage.objects.name))[1]
  AND public.is_workspace_owner(w.id)
))
WITH CHECK (bucket_id = 'webhook-images' AND EXISTS (
  SELECT 1 FROM public.workspaces w WHERE w.id::text = (storage.foldername(storage.objects.name))[1]
  AND public.is_workspace_owner(w.id)
));
CREATE POLICY "Owners delete workspace images" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'webhook-images' AND EXISTS (
  SELECT 1 FROM public.workspaces w WHERE w.id::text = (storage.foldername(storage.objects.name))[1]
  AND public.is_workspace_owner(w.id)
));
