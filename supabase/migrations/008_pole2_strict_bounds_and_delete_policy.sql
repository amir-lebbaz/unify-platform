-- Phase 7.5: Non-destructive pin purge + authenticated DELETE policy on campus_locations
UPDATE public.campus_locations
SET latitude = NULL,
    longitude = NULL,
    verified_gps = false;

UPDATE public.lost_items
SET latitude = NULL,
    longitude = NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'campus_locations'
      AND policyname = 'campus_locations_authenticated_delete'
  ) THEN
    CREATE POLICY campus_locations_authenticated_delete
      ON public.campus_locations
      FOR DELETE
      TO authenticated
      USING (true);
  END IF;
END $$;
