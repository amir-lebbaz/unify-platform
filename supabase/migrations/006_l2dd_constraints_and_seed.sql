-- Run this migration in Supabase SQL Editor (mtuhuzmyhbemdfsbyhpf)
-- Expands constraints for 4 L2DD groups + Saturday + Rattrapage and seeds the 43 official L2DD sessions.

ALTER TABLE public.unify_profiles
  DROP CONSTRAINT IF EXISTS unify_profiles_group_number_check,
  ADD CONSTRAINT unify_profiles_group_number_check
    CHECK (group_number IN ('1', '2', '3', '4') OR group_number IS NULL);

ALTER TABLE public.notifications
  DROP CONSTRAINT IF EXISTS notifications_target_group_check,
  ADD CONSTRAINT notifications_target_group_check
    CHECK (target_group IN ('1', '2', '3', '4', 'ALL'));

ALTER TABLE public.timetables
  ADD COLUMN IF NOT EXISTS module_code text;

ALTER TABLE public.timetables
  DROP CONSTRAINT IF EXISTS timetables_day_of_week_check,
  ADD CONSTRAINT timetables_day_of_week_check
    CHECK (day_of_week IN ('Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'));

ALTER TABLE public.timetables
  DROP CONSTRAINT IF EXISTS timetables_group_number_check,
  ADD CONSTRAINT timetables_group_number_check
    CHECK (group_number IN ('1', '2', '3', '4', 'ALL'));

ALTER TABLE public.timetables
  DROP CONSTRAINT IF EXISTS timetables_session_type_check,
  ADD CONSTRAINT timetables_session_type_check
    CHECK (session_type IN ('Cours', 'TD', 'TP', 'Rattrapage'));

DELETE FROM public.timetables;

INSERT INTO public.timetables (module_code, subject, session_type, group_number, day_of_week, start_time, end_time, room, professor, status) VALUES
-- Shared Cours (ALL)
('algo', 'Algorithmique et SDD 3', 'Cours', 'ALL', 'Saturday', '08:00', '09:25', 'المدرج B', 'الياس عامر', 'ACTIVE'),
('poo', 'Programmation Orientée Objet', 'Cours', 'ALL', 'Saturday', '09:35', '11:00', 'المدرج B', 'شريقن', 'ACTIVE'),
('archi', 'Architecture des ordinateurs', 'Cours', 'ALL', 'Saturday', '12:45', '14:10', 'المدرج C', 'حميني', 'ACTIVE'),
('si', 'Système d''information', 'Cours', 'ALL', 'Saturday', '14:20', '15:55', 'المدرج C', 'كشنة', 'ACTIVE'),
('proba', 'Proba stat', 'Cours', 'ALL', 'Monday', '12:45', '14:10', 'المدرج C', 'بوكحيلة', 'ACTIVE'),
('methodes', 'Méthodes Numérique', 'Cours', 'ALL', 'Monday', '14:20', '15:55', 'المدرج C', 'خليلي', 'ACTIVE'),
('gp', 'Gestion de projets', 'Cours', 'ALL', 'Wednesday', '11:10', '12:35', 'المدرج B', 'مزغيش', 'ACTIVE'),

-- Group 1
('si', 'Système d''information', 'TD', '1', 'Sunday', '08:00', '09:25', 'R2', 'كشنة', 'ACTIVE'),
('methodes', 'Méthodes Numérique', 'TD', '1', 'Sunday', '09:35', '11:00', 'R2', 'سماعيل', 'ACTIVE'),
('proba', 'Proba stat', 'TD', '1', 'Sunday', '12:45', '14:10', 'R7', 'عبيدي', 'ACTIVE'),
('algo', 'Algorithmique et SDD 3', 'TP', '1', 'Sunday', '14:20', '15:55', 'TP2', 'عامر الياس', 'ACTIVE'),
('poo', 'Programmation Orientée Objet', 'TP', '1', 'Monday', '09:35', '11:00', 'TP4', 'شريقن', 'ACTIVE'),
('archi', 'Architecture des ordinateurs', 'TP', '1', 'Tuesday', '12:45', '14:10', 'R13', 'غراب', 'ACTIVE'),
('gp', 'Gestion de projets', 'TD', '1', 'Tuesday', '14:20', '15:55', 'R2', 'مزغيش', 'ACTIVE'),
('archi', 'Architecture des ordinateurs', 'TD', '1', 'Wednesday', '08:00', '09:25', 'R6', 'حميني', 'ACTIVE'),
('algo', 'Algorithmique et SDD 3', 'TD', '1', 'Wednesday', '09:35', '11:00', 'R6', 'الياس', 'ACTIVE'),

-- Group 2
('methodes', 'Méthodes Numérique', 'TD', '2', 'Sunday', '08:00', '09:25', 'R3', 'سماعيل', 'ACTIVE'),
('si', 'Système d''information', 'TD', '2', 'Sunday', '09:35', '11:00', 'R3', 'كشنة', 'ACTIVE'),
('algo', 'Algorithmique et SDD 3', 'TP', '2', 'Sunday', '12:45', '14:10', 'TP2', 'عامر الياس', 'ACTIVE'),
('proba', 'Proba stat', 'TD', '2', 'Sunday', '14:20', '15:55', 'R7', 'عبيدي', 'ACTIVE'),
('poo', 'Programmation Orientée Objet', 'TP', '2', 'Monday', '08:00', '09:25', 'TP4', 'شريقن', 'ACTIVE'),
('gp', 'Gestion de projets', 'TD', '2', 'Tuesday', '12:45', '14:10', 'R2', 'مزغيش', 'ACTIVE'),
('archi', 'Architecture des ordinateurs', 'TP', '2', 'Tuesday', '14:20', '15:55', 'R13', 'غراب', 'ACTIVE'),
('algo', 'Algorithmique et SDD 3', 'TD', '2', 'Wednesday', '08:00', '09:25', 'R8', 'الياس', 'ACTIVE'),
('archi', 'Architecture des ordinateurs', 'TD', '2', 'Wednesday', '09:35', '11:00', 'R8', 'حميني', 'ACTIVE'),

-- Group 3
('proba', 'Proba stat', 'TD', '3', 'Sunday', '08:00', '09:25', 'R4', 'بن مسعود', 'ACTIVE'),
('algo', 'Algorithmique et SDD 3', 'TD', '3', 'Sunday', '09:35', '11:00', 'R4', 'عامر الياس', 'ACTIVE'),
('methodes', 'Méthodes Numérique', 'TD', '3', 'Sunday', '12:45', '14:10', 'R3', 'خليلي', 'ACTIVE'),
('si', 'Système d''information', 'TD', '3', 'Sunday', '14:20', '15:55', 'R3', 'كشنة', 'ACTIVE'),
('gp', 'Gestion de projets', 'TD', '3', 'Tuesday', '08:00', '09:25', 'R2', 'مزغيش', 'ACTIVE'),
('archi', 'Architecture des ordinateurs', 'TD', '3', 'Tuesday', '09:35', '11:00', 'R2', 'حميني', 'ACTIVE'),
('algo', 'Algorithmique et SDD 3', 'TP', '3', 'Tuesday', '12:45', '14:10', 'TP3', 'سعادنة', 'ACTIVE'),
('poo', 'Programmation Orientée Objet', 'TP', '3', 'Tuesday', '14:20', '15:55', 'TP5', 'شريقن', 'ACTIVE'),
('archi', 'Architecture des ordinateurs', 'TP', '3', 'Wednesday', '08:00', '09:25', 'TP2', 'غراب', 'ACTIVE'),

-- Group 4
('algo', 'Algorithmique et SDD 3', 'TD', '4', 'Sunday', '08:00', '09:25', 'R6', 'عامر الياس', 'ACTIVE'),
('proba', 'Proba stat', 'TD', '4', 'Sunday', '09:35', '11:00', 'R6', 'بن مسعود', 'ACTIVE'),
('si', 'Système d''information', 'TD', '4', 'Sunday', '12:45', '14:10', 'R4', 'كشنة', 'ACTIVE'),
('methodes', 'Méthodes Numérique', 'TD', '4', 'Sunday', '14:20', '15:55', 'R4', 'خليلي', 'ACTIVE'),
('archi', 'Architecture des ordinateurs', 'TD', '4', 'Tuesday', '08:00', '09:25', 'R3', 'حميني', 'ACTIVE'),
('gp', 'Gestion de projets', 'TD', '4', 'Tuesday', '09:35', '11:00', 'R3', 'مزغيش', 'ACTIVE'),
('archi', 'Architecture des ordinateurs', 'TP', '4', 'Tuesday', '11:10', '12:35', 'TP2', 'غراب', 'ACTIVE'),
('poo', 'Programmation Orientée Objet', 'TP', '4', 'Tuesday', '12:45', '14:10', 'TP5', 'شريقن', 'ACTIVE'),
('algo', 'Algorithmique et SDD 3', 'TP', '4', 'Tuesday', '14:20', '15:55', 'TP3', 'سعادنة', 'ACTIVE');
