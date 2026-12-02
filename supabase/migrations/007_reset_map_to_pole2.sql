-- Phase 7: Reset Map Pins from Pole 1 to Pole 2 Techno (القطب الجامعي الثاني - تيكنو)
-- Run in Supabase SQL Editor for mtuhuzmyhbemdfsbyhpf.

-- 1. Remove legacy Pole 1 / non-L2 synthetic campus_locations rows
DELETE FROM public.campus_locations
WHERE room_code IS NULL
   OR room_code NOT IN (
     'المدرج B', 'المدرج C',
     'R2', 'R3', 'R4', 'R6', 'R7', 'R8', 'R13',
     'TP2', 'TP3', 'TP4', 'TP5'
   );

-- 2. Reset coordinates on remaining 13 L2DD rooms so they can be pinned accurately on Pole 2
UPDATE public.campus_locations
SET latitude = NULL, longitude = NULL, verified_gps = false, updated_at = now();

-- 3. Reset coordinates on the 4 seeded lost_items rows (removing Pole 1 coordinates)
UPDATE public.lost_items
SET latitude = NULL, longitude = NULL
WHERE author_id IS NULL;
