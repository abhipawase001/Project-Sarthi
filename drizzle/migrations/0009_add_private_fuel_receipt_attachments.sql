ALTER TABLE public.fuel_logs ADD COLUMN receipt_path text;

CREATE POLICY "Depot staff can upload Sarthi fuel receipts"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'sarthi-fuel-receipts'
  AND (storage.foldername(name))[1] = (select auth.uid())::text
  AND (select private.has_any_role((select auth.uid()), ARRAY['admin'::public.app_role, 'dispatcher'::public.app_role]))
);

CREATE POLICY "Depot staff can view Sarthi fuel receipts"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'sarthi-fuel-receipts'
  AND (select private.has_any_role((select auth.uid()), ARRAY['admin'::public.app_role, 'dispatcher'::public.app_role]))
);