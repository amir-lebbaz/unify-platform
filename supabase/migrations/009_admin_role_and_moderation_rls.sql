-- Migration 009: Admin role constraint + Admin DELETE moderation policies
-- Run in Supabase SQL Editor (mtuhuzmyhbemdfsbyhpf) when activating an admin account.

ALTER TABLE public.unify_profiles
  DROP CONSTRAINT IF EXISTS unify_profiles_role_check,
  ADD CONSTRAINT unify_profiles_role_check
    CHECK (role IN ('student', 'professor', 'admin'));

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'projects' AND policyname = 'projects_admin_delete'
  ) THEN
    CREATE POLICY projects_admin_delete ON public.projects
      FOR DELETE TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.unify_profiles p
          WHERE p.id = auth.uid() AND p.role = 'admin'
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'lost_items' AND policyname = 'lost_items_admin_delete'
  ) THEN
    CREATE POLICY lost_items_admin_delete ON public.lost_items
      FOR DELETE TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.unify_profiles p
          WHERE p.id = auth.uid() AND p.role = 'admin'
        )
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'room_pulses' AND policyname = 'room_pulses_admin_delete'
  ) THEN
    CREATE POLICY room_pulses_admin_delete ON public.room_pulses
      FOR DELETE TO authenticated
      USING (
        EXISTS (
          SELECT 1 FROM public.unify_profiles p
          WHERE p.id = auth.uid() AND p.role = 'admin'
        )
      );
  END IF;
END $$;
