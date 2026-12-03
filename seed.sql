-- ============================================================
-- Coeur et Museau - Gardiennage — données de démonstration
-- À exécuter APRÈS schema.sql, dans Supabase > SQL Editor.
-- Ces lignes reproduisent exactement les données démo de
-- l'application Muse actuelle (6 gardiennes, 3 demandes,
-- 4 élevages), toutes étiquetées "démonstration" (is_demo = true).
--
-- owner_id : les données démo n'appartiennent à aucun compte
-- réel. On utilise un UUID fixe de démonstration. Comme la
-- colonne owner_id référence auth.users, l'insertion directe
-- échouera tant que cet utilisateur n'existe pas.
-- DEUX OPTIONS :
--   A) Recommandé : laisser le site afficher ces données depuis
--      son fichier local (app.js contient les mêmes données) tant
--      que la base est vide, et ne pas exécuter ce fichier.
--      Les vraies inscriptions créeront ensuite les vraies lignes.
--   B) Pour avoir les démos DANS Supabase : créer d'abord un
--      compte de test dans Supabase Auth, copier son UUID, puis
--      remplacer '00000000-0000-0000-0000-000000000001' ci-dessous
--      par cet UUID, et exécuter. Les lignes démo appartiendront
--      alors à ce compte de test.
-- ============================================================

-- ---------- 6 gardiennes démo ----------
insert into public.sitters
  (owner_id, name, city, bio, services, rate_per_day, dog_sizes, availability_dates, rating, reviews_count, is_demo)
values
  ('00000000-0000-0000-0000-000000000001', 'Sophie Tremblay', 'Montréal',
   'Amoureuse des chiens depuis toujours, je garde à mon domicile avec une grande cour clôturée. Promenades au parc chaque jour et photos envoyées aux propriétaires.',
   'Garde à domicile, promenades, visites', 35, ARRAY['grand','moyen','petit'],
   ARRAY['2026-12-07','2026-12-08','2026-12-09','2026-12-10','2026-12-11','2026-12-12','2026-12-13','2026-12-19','2026-12-20','2026-12-21','2026-12-22','2026-12-23','2026-12-24','2026-12-25','2026-12-26','2026-12-27']::date[],
   4.9, 47, true),
  ('00000000-0000-0000-0000-000000000001', 'Marie-Claude Bélanger', 'Québec',
   'Retraitée et passionnée des bouledogues français. Je garde un seul chien à la fois, pour lui donner toute mon attention, dans une maison calme sans autres animaux.',
   'Garde à domicile, visites', 30, ARRAY['moyen','petit'],
   ARRAY['2026-12-12','2026-12-13','2026-12-19','2026-12-20','2026-12-21','2026-12-22','2026-12-23']::date[],
   5.0, 32, true),
  ('00000000-0000-0000-0000-000000000001', 'Karine Lapointe', 'Laval',
   'Éducatrice canine en formation, sportive et disponible les fins de semaine. Parfaite pour les chiens énergiques qui ont besoin de bouger : course, parc à chiens et jeux.',
   'Promenades, garde à domicile', 28, ARRAY['grand','moyen'],
   ARRAY['2026-12-07','2026-12-08','2026-12-09','2026-12-10','2026-12-11','2026-12-12','2026-12-13']::date[],
   4.8, 21, true),
  ('00000000-0000-0000-0000-000000000001', 'Hélène Gagnon', 'Sherbrooke',
   'Je garde les petits chiens et les chiens âgés à leur rythme, avec beaucoup de câlins. Expérience avec l''administration de médicaments et les soins quotidiens.',
   'Visites, garde à domicile', 25, ARRAY['moyen','petit'],
   ARRAY['2026-12-07','2026-12-08','2026-12-09','2026-12-10','2026-12-11','2026-12-12','2026-12-13','2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18','2026-12-19','2026-12-20','2026-12-21','2026-12-22','2026-12-23','2026-12-24','2026-12-25','2026-12-26','2026-12-27']::date[],
   4.9, 58, true),
  ('00000000-0000-0000-0000-000000000001', 'Julie Moreau', 'Gatineau',
   'Travailleuse à domicile, je suis là toute la journée pour tenir compagnie à votre chien. Bilingue français-anglais, je m''adapte à toutes les routines.',
   'Garde à domicile, visites, promenades', 32, ARRAY['grand','moyen','petit'],
   ARRAY['2026-12-19','2026-12-20','2026-12-21','2026-12-22','2026-12-23','2026-12-24','2026-12-25','2026-12-26','2026-12-27']::date[],
   4.7, 15, true),
  ('00000000-0000-0000-0000-000000000001', 'Nathalie Roy', 'Trois-Rivières',
   'Propriétaire de deux chiens, je sais ce que c''est de partir la tête tranquille. Rapports quotidiens avec photos et vidéos de votre compagnon.',
   'Garde à domicile, promenades', 27, ARRAY['grand','moyen','petit'],
   ARRAY['2026-12-07','2026-12-08','2026-12-09','2026-12-10','2026-12-11']::date[],
   4.8, 26, true)
on conflict do nothing;

-- ---------- 3 demandes démo ----------
insert into public.requests
  (owner_id, owner_name, dog_name, dog_breed, city, service, start_date, end_date, needed_dates, notes, status, is_demo)
values
  ('00000000-0000-0000-0000-000000000001', 'Famille Côté', 'Biscuit', 'Golden retriever, 3 ans', 'Montréal', 'garde',
   '2026-12-19', '2026-12-27',
   ARRAY['2026-12-19','2026-12-20','2026-12-21','2026-12-22','2026-12-23','2026-12-24','2026-12-25','2026-12-26','2026-12-27']::date[],
   'Nous partons dans le Sud pour Noël. Biscuit est doux, propre et adore les promenades. Nourriture et jouets fournis.', 'open', true),
  ('00000000-0000-0000-0000-000000000001', 'M. Bergeron', 'Pixel', 'Bouledogue français, 2 ans', 'Québec', 'visites',
   '2026-12-12', '2026-12-13',
   ARRAY['2026-12-12','2026-12-13']::date[],
   'Deux visites par jour pendant une fin de semaine : repas, eau fraîche et une courte sortie. Pixel est colleux et facile à vivre.', 'open', true),
  ('00000000-0000-0000-0000-000000000001', 'Mme Fontaine', 'Rocky', 'Berger australien, 1 an', 'Laval', 'promenade',
   '2026-12-07', '2026-12-11',
   ARRAY['2026-12-07','2026-12-08','2026-12-09','2026-12-10','2026-12-11']::date[],
   'Rocky déborde d''énergie ! Une longue promenade en milieu de journée, du lundi au vendredi, pendant que je suis au travail.', 'open', true)
on conflict do nothing;

-- ---------- 4 élevages démo ----------
-- Coordonnées = centres approximatifs des villes (pour la carte).
insert into public.breeders
  (owner_id, name, breed, city, description, contact, lat, lng, is_demo)
values
  ('00000000-0000-0000-0000-000000000001', 'Élevage des Petits Anges', 'Chihuahua', 'Drummondville',
   'Élevage familial de chihuahuas élevés à la maison, socialisés dès le plus jeune âge. Chiots vendus vaccinés, vermifugés et avec garantie de santé de 2 ans.',
   '819-555-0142 (numéro de démonstration)', 45.88, -72.48, true),
  ('00000000-0000-0000-0000-000000000001', 'Élevage Cœur de Bouledogue', 'Bouledogue français', 'Sherbrooke',
   'Bouledogues français élevés en milieu familial, parents testés pour la santé. Nous prenons le temps de bien choisir les familles pour chaque chiot.',
   '819-555-0187 (numéro de démonstration)', 45.40, -71.90, true),
  ('00000000-0000-0000-0000-000000000001', 'Élevage du Fjord', 'Husky sibérien', 'Saguenay',
   'Huskys sibériens élevés en plein air au Saguenay, habitués aux grands espaces et aux enfants. Chiots prêts à partir à partir de 8 semaines.',
   '418-555-0119 (numéro de démonstration)', 48.43, -71.07, true),
  ('00000000-0000-0000-0000-000000000001', 'Élevage Douceur Royale', 'Caniche', 'Lévis',
   'Caniches toys et miniatures, élevés avec soin dans un environnement calme. Suivi offert aux familles après l''adoption, pour toute la vie du chien.',
   '418-555-0163 (numéro de démonstration)', 46.79, -71.18, true)
on conflict do nothing;
