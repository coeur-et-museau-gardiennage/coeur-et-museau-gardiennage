-- ============================================================
-- Coeur et Museau - Gardiennage — schéma Supabase (Postgres)
-- Projet : coeur-et-museau-gardiennage
-- URL    : https://mpepylqppcyiukgwpqyd.supabase.co
-- Région : Canada Central (ca-central-1)
--
-- COMMENT L'APPLIQUER (voir README.md, étape 3) :
--   Tableau de bord Supabase > SQL Editor > New query >
--   coller tout ce fichier > Run.
--   Le script est idempotent : on peut le relancer sans
--   casser les données (CREATE TABLE IF NOT EXISTS, etc.).
--
-- RÈGLES DE SÉCURITÉ (RLS) — résumé :
--   * Lecture publique : sitters, requests, breeders publiés
--     (sans les coordonnées privées : les contacts affichés
--     sont ceux que la personne a choisi de rendre publics).
--   * Écriture : seulement la personne connectée, sur ses
--     propres lignes (owner_id = auth.uid()).
--   * memberships : chacun ne voit que les siens ; Lo
--     (administratrice) les active après vérification Stripe.
--     Le statut "active" ne peut pas être mis par l'utilisateur
--     lui-même en écriture directe (voir la politique ci-dessous :
--     l'insertion ne crée que "pending" ; l'activation se fait
--     par Lo dans le tableau de bord, ou plus tard par une
--     Edge Function avec la clé service_role).
--   * Les profils contiennent un champ email/phone privés :
--     ils ne sont jamais sélectionnés par les requêtes publiques
--     du site (le code n'utilise que les colonnes publiques).
--     Pour une protection complète, créer plus tard une vue
--     publique sans ces colonnes. En phase 1, ne pas mettre
--     d'adresse courriel ni de téléphone personnel dans les
--     champs "contact public" des élevages.
-- ============================================================

-- Extensions utiles
create extension if not exists "pgcrypto";

-- ---------- Profils (1 ligne par compte Supabase Auth) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  email text,
  phone text,
  city text,
  role text not null default 'owner' check (role in ('owner','sitter','both')),
  created_at timestamptz not null default now()
);

-- ---------- Gardiennes / gardiens ----------
create table if not exists public.sitters (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  city text not null,
  bio text default '',
  services text default '',            -- ex. "Garde à domicile, promenades, visites"
  rate_per_day numeric(8,2) not null default 30,
  dog_sizes text[] not null default '{}', -- 'petit' | 'moyen' | 'grand'
  availability_dates date[] not null default '{}', -- jours dispo (YYYY-MM-DD)
  photo_url text,                       -- URL Supabase Storage (plus tard)
  rating numeric(3,2) default null,    -- null = pas encore d'avis
  reviews_count integer not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists sitters_city_idx on public.sitters (city);
create index if not exists sitters_rate_idx on public.sitters (rate_per_day);

-- ---------- Demandes de garde (propriétaires) ----------
create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  owner_name text not null,
  dog_name text not null,
  dog_breed text default '',
  city text not null,
  service text not null default 'garde' check (service in ('garde','visites','promenade')),
  start_date date,
  end_date date,
  needed_dates date[] not null default '{}', -- jours cochés, non consécutifs OK
  notes text default '',
  status text not null default 'open' check (status in ('open','accepted','completed')),
  accepted_by uuid references auth.users (id) on delete set null,
  accepted_by_name text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists requests_status_idx on public.requests (status);
create index if not exists requests_city_idx on public.requests (city);

-- ---------- Élevages ----------
create table if not exists public.breeders (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users (id) on delete cascade,
  name text not null,
  breed text not null,                  -- ex. "Chihuahua"
  city text not null,
  description text default '',
  contact text default '',             -- contact PUBLIC choisi par l'éleveur
  lat double precision,                -- géocodé côté site (villes connues du Québec)
  lng double precision,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists breeders_breed_idx on public.breeders (breed);
create index if not exists breeders_city_idx on public.breeders (city);

-- ---------- Visites du site (compteur gratuit, sans cookie) ----------
-- Une ligne par visite (une par session de navigation). Aucune
-- donnée personnelle : pas d'IP, pas de courriel, juste la page
-- et la date. Le total s'affiche dans le pied de page du site.
create table if not exists public.visits (
  id uuid primary key default gen_random_uuid(),
  page text not null default 'home',
  created_at timestamptz not null default now()
);

-- ---------- Abonnements (9,99 $/mois, un seul pour tout) ----------
create table if not exists public.memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  member_name text not null,            -- nom affiché, utilisé pour le contrôle d'accès
  status text not null default 'pending' check (status in ('pending','active','cancelled')),
  -- 'pending'   : la personne a cliqué "J'ai payé" (phase 1, vérification manuelle)
  -- 'active'    : Lo a vérifié le paiement dans Stripe et activé l'abonnement
  -- 'cancelled' : abonnement annulé
  stripe_link_used text default 'https://buy.stripe.com/6oU8wQ3fidlyd7U0WX6AM00',
  paid_at timestamptz,
  activated_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id)
);

-- ============================================================
-- RLS — activer sur toutes les tables
-- ============================================================
alter table public.profiles    enable row level security;
alter table public.sitters     enable row level security;
alter table public.requests    enable row level security;
alter table public.breeders    enable row level security;
alter table public.memberships enable row level security;
alter table public.visits     enable row level security;

-- ---------- visits ----------
-- Tout le monde peut enregistrer une visite (anonyme) et lire le total.
drop policy if exists "visits: insert anonyme" on public.visits;
create policy "visits: insert anonyme" on public.visits
  for insert with check (true);
drop policy if exists "visits: lecture publique" on public.visits;
create policy "visits: lecture publique" on public.visits
  for select using (true);

-- ---------- profiles ----------
drop policy if exists "profiles: lecture publique" on public.profiles;
create policy "profiles: lecture publique" on public.profiles
  for select using (true);
drop policy if exists "profiles: chacun modifie le sien" on public.profiles;
create policy "profiles: chacun modifie le sien" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- ---------- sitters ----------
drop policy if exists "sitters: lecture publique" on public.sitters;
create policy "sitters: lecture publique" on public.sitters
  for select using (true);
drop policy if exists "sitters: insert par le propriétaire du profil" on public.sitters;
create policy "sitters: insert par le propriétaire du profil" on public.sitters
  for insert with check (auth.uid() = owner_id);
drop policy if exists "sitters: update/delete par le propriétaire" on public.sitters;
create policy "sitters: update/delete par le propriétaire" on public.sitters
  for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "sitters: delete par le propriétaire" on public.sitters;
create policy "sitters: delete par le propriétaire" on public.sitters
  for delete using (auth.uid() = owner_id);

-- ---------- requests ----------
drop policy if exists "requests: lecture publique" on public.requests;
create policy "requests: lecture publique" on public.requests
  for select using (true);
drop policy if exists "requests: insert par le propriétaire" on public.requests;
create policy "requests: insert par le propriétaire" on public.requests
  for insert with check (auth.uid() = owner_id);
drop policy if exists "requests: update par le propriétaire ou la gardienne qui accepte" on public.requests;
create policy "requests: update par le propriétaire ou la gardienne qui accepte" on public.requests
  for update using (auth.uid() = owner_id or auth.uid() = accepted_by)
  with check (auth.uid() = owner_id or auth.uid() = accepted_by);
drop policy if exists "requests: delete par le propriétaire" on public.requests;
create policy "requests: delete par le propriétaire" on public.requests
  for delete using (auth.uid() = owner_id);

-- ---------- breeders ----------
drop policy if exists "breeders: lecture publique" on public.breeders;
create policy "breeders: lecture publique" on public.breeders
  for select using (true);
drop policy if exists "breeders: insert par le propriétaire" on public.breeders;
create policy "breeders: insert par le propriétaire" on public.breeders
  for insert with check (auth.uid() = owner_id);
drop policy if exists "breeders: update/delete par le propriétaire" on public.breeders;
create policy "breeders: update/delete par le propriétaire" on public.breeders
  for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "breeders: delete par le propriétaire" on public.breeders;
create policy "breeders: delete par le propriétaire" on public.breeders
  for delete using (auth.uid() = owner_id);

-- ---------- memberships ----------
-- Chacun ne voit que son propre abonnement.
drop policy if exists "memberships: lecture par le titulaire" on public.memberships;
create policy "memberships: lecture par le titulaire" on public.memberships
  for select using (auth.uid() = user_id);
-- Un utilisateur ne peut créer qu'un abonnement "pending" pour lui-même.
drop policy if exists "memberships: insert pending par le titulaire" on public.memberships;
create policy "memberships: insert pending par le titulaire" on public.memberships
  for insert with check (auth.uid() = user_id and status = 'pending');
-- Un utilisateur ne peut pas s'activer lui-même : aucune politique
-- UPDATE pour l'utilisateur. L'activation se fait par Lo dans le
-- tableau de bord Supabase (Table Editor) après vérification dans
-- Stripe, ou plus tard par une Edge Function (service_role).
-- Pour permettre à Lo d'activer depuis le tableau de bord, aucune
-- politique n'est nécessaire : le tableau de bord utilise la clé
-- service_role et contourne RLS.

-- ============================================================
-- Stockage des photos (à activer quand Lo veut les photos)
-- Bucket "photos" (public en lecture). À créer dans le tableau
-- de bord : Storage > New bucket > nom "photos", Public = ON.
-- Les règles ci-dessous sont à coller dans Storage > Policies
-- après la création du bucket (elles ne font rien tant que le
-- bucket n'existe pas).
--
--   create policy "photos: lecture publique" on storage.objects
--     for select using (bucket_id = 'photos');
--   create policy "photos: téléversement par les connectés" on storage.objects
--     for insert with check (bucket_id = 'photos' and auth.role() = 'authenticated');
--   create policy "photos: suppression par le propriétaire" on storage.objects
--     for delete using (bucket_id = 'photos' and auth.uid() = owner);
-- ============================================================
