-- Migration 011: Campus Landmark Live Photos (photo_url column & campus-photos bucket)
ALTER TABLE public.campus_locations
ADD COLUMN IF NOT EXISTS photo_url text;

INSERT INTO storage.buckets (id, name, public)
VALUES ('campus-photos', 'campus-photos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "campus_photos_public_read" ON storage.objects;
CREATE POLICY "campus_photos_public_read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'campus-photos');

DROP POLICY IF EXISTS "campus_photos_auth_insert" ON storage.objects;
CREATE POLICY "campus_photos_auth_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'campus-photos');

DROP POLICY IF EXISTS "campus_photos_auth_update" ON storage.objects;
CREATE POLICY "campus_photos_auth_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'campus-photos')
  WITH CHECK (bucket_id = 'campus-photos');
