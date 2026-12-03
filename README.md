# Coeur et Museau - Gardiennage — site web public (gratuit)

Site reconstruit pour le plan approuvé par Lo le 3 décembre 2026 :
**Supabase Free + Cloudflare Pages Free**, 0 $/mois, sans carte de crédit.
Lien de paiement Stripe réel (ne pas changer) :
https://buy.stripe.com/6oU8wQ3fidlyd7U0WX6AM00

## Ce que contient le site

- Bilingue FR (par défaut) / EN, bouton en haut de chaque page, pour tout le Québec.
- **Un seul abonnement à 9,99 $ CAD/mois donne accès à tout** (propriétaire,
  gardienne et Élevage) — jamais 9,99 $ par catégorie.
- Propriétaires : publier une demande avec calendrier des jours demandés
  (jours non consécutifs permis).
- Gardiennes : créer un profil avec calendrier de disponibilité, accepter
  une demande (contrat).
- Recherche avec filtres : ville/région, dates, prix maximum, taille de
  chien, service.
- Élevage : annuaire bilingue, recherche par race et par ville, carte
  Leaflet + OpenStreetMap (gratuit). Les épingles sont les centres
  approximatifs des villes du Québec (34 villes connues dans `app.js`).
- Données de démonstration (identiques à l'app Muse actuelle, étiquetées
  « démonstration ») : 6 gardiennes, 3 demandes, 4 élevages
  (Chihuahua, Bouledogue français, Husky sibérien, Caniche).
- Paiement : bouton « Payer sur Stripe — 9,99 $/mois » qui ouvre la page
  Stripe dans un nouvel onglet. **Aucune carte n'est collectée sur le site.**
  Vérification des paiements **manuelle (phase 1)** : après le paiement, la
  personne clique « J'ai payé » → abonnement `pending` → Lo vérifie dans
  Stripe, puis active l'abonnement. Pas de webhook automatique pour l'instant,
  et **jamais de clé secrète Stripe dans le code**.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Toutes les pages (Accueil, Gardiennes, Demandes, Élevage, Abonnement, Mon compte) |
| `styles.css` | Mise en page (responsive, mobile d'abord) |
| `app.js` | Toute la logique : FR/EN, filtres, calendriers, carte, formulaires, Auth Supabase, mode local de secours |
| `config.js` | **À remplir** : clé `anon` de Supabase (voir étape 2). URL Supabase et lien Stripe déjà remplis |
| `schema.sql` | Tables Supabase + règles de sécurité RLS (profiles, sitters, requests, breeders, memberships) |
| `seed.sql` | Données démo pour Supabase (optionnel — voir le haut du fichier) |
| `confidentialite.html`, `conditions.html` | Politique de confidentialité et conditions (FR + EN, simples) |
| `.gitignore` | Exclut `node_modules/` |

Technique : site **statique, sans étape de build** (HTML/CSS/JS pur).
Supabase JS est chargé depuis un CDN (`jsdelivr`, `@supabase/supabase-js@2`).
Leaflet est chargé depuis `unpkg`. Aucune clé secrète dans le code.

## Déploiement — étapes exactes, dans l'ordre

### Étape 1 — GitHub : créer le dépôt (Lo / parent, avec le compte `coeur-et-museau-gardiennage`)

1. Se connecter à https://github.com (compte `coeur-et-museau-gardiennage`).
2. New repository → nom : `coeur-et-museau-gardiennage` → Public → Create.
3. Verser le contenu de ce dossier dans le dépôt (branche `main`) :
   ```bash
   cd ~/workspace/coeur-et-museau-site
   git init
   git add .
   git commit -m "Site Coeur et Museau - Gardiennage"
   git branch -M main
   git remote add origin https://github.com/coeur-et-museau-gardiennage/coeur-et-museau-gardiennage.git
   git push -u origin main
   ```
   (GitHub demandera une connexion ; ne jamais mettre de mot de passe dans le code.)

### Étape 2 — Supabase : clés et tables (Lo / parent)

1. Tableau de bord Supabase → projet `coeur-et-museau-gardiennage`
   (https://mpepylqppcyiukgwpqyd.supabase.co).
2. **Authentification** : Authentication → Providers → **Email** activé
   (fait le 3 déc. 2026). **Google : pas encore activé** (demande un
   Client ID/Secret Google Cloud ; URL de redirection à autoriser dans
   Google : `https://mpepylqppcyiukgwpqyd.supabase.co/auth/v1/callback`).
   Le bouton Google est masqué sur le site en attendant (voir
   « Correctifs du 3 déc. 2026 », point 5).
3. **Tables** : SQL Editor → New query → coller tout `schema.sql` → Run.
   Vérifier que les 5 tables existent : `profiles`, `sitters`, `requests`,
   `breeders`, `memberships`.
4. **Clé anon** : Settings → API → copier la clé **« anon public »** et la
   coller dans `config.js` à la place de `À-REMPLIR`.
   ⚠️ Ne JAMAIS copier la clé `service_role` dans le site : elle est secrète
   et contourne les règles de sécurité.
5. (Optionnel) Données démo dans Supabase : voir les instructions en haut
   de `seed.sql`. Sinon, les démos s'affichent déjà depuis le site tant que
   la base est vide.
6. (Plus tard, pour les photos) Storage → New bucket `photos`, Public = ON,
   puis appliquer les règles de stockage commentées à la fin de `schema.sql`.

### Étape 3 — Cloudflare Pages : déployer (Lo / parent)

1. Tableau de bord Cloudflare (compte `lberguignol@gmail.com`) →
   Workers & Pages → Create → Pages → **Connect to Git**.
2. Autoriser Cloudflare à accéder à GitHub, choisir le dépôt
   `coeur-et-museau-gardiennage`, branche `main`.
3. Build settings (site statique, **aucun build**) :
   - Framework preset : **None**
   - Build command : *(laisser vide)*
   - Build output directory : `/` (racine)
4. Create → Deploy. L'adresse gratuite sera du type
   `coeur-et-museau-gardiennage.pages.dev` (le nom exact est confirmé à la
   création ; ne pas l'annoncer avant).
5. Chaque `git push` sur `main` redéploie automatiquement le site.

### Étape 4 — Tests avant de lancer (ne pas sauter)

1. Ouvrir l'adresse `.pages.dev` sans être connectée : l'accueil, les
   gardiennes démo, les demandes et l'Élevage s'affichent ; la carte montre
   les 4 élevages démo.
2. Créer 2 comptes de test (un propriétaire, une gardienne) : inscription
   par courriel, puis « Continuer avec Google » si activé.
3. Pour chaque compte de test : payer 9,99 $ sur Stripe ? **Non — ne pas
   payer pour vrai pendant les tests.** Simuler ainsi : cliquer « J'ai
   payé » (statut `pending`), puis dans Supabase → Table Editor →
   `memberships` → passer le statut à `active` (c'est exactement ce que Lo
   fera pour un vrai client après vérification dans Stripe).
4. Tester : publier une demande avec des jours cochés non consécutifs,
   créer un profil de gardienne avec des jours disponibles, accepter une
   demande, filtrer par ville / dates / prix / taille / service, ajouter un
   élevage et le chercher par race (ex. Chihuahua).
5. Vérifier sur téléphone et sur ordinateur, en français et en anglais.
6. Vérifier que le bouton Stripe ouvre bien la page
   « Coeur et Museau - Gardiennage », 9,99 $ par mois.
7. Remplacer le texte `[Ajoute le lien de l'application ici quand il sera prêt]`
   dans le texte de présentation Facebook par la vraie adresse `.pages.dev`.

### Étape 5 — Après le lancement

- Surveiller chaque semaine : nombre d'inscrits, espace Supabase (limite
  500 Mo), transferts (5 Go/mois), et **exporter une copie des données
  chaque semaine** (pas de sauvegarde automatique sur le plan gratuit).
- Supabase met le projet en pause après 1 semaine sans activité : les
  données ne sont pas supprimées, réactivation en 1 clic dans le tableau
  de bord.
- Pour activer un abonnement payé : Stripe Dashboard → vérifier le paiement
  de 9,99 $ → Supabase → Table Editor → `memberships` → statut `pending`
  → `active`, remplir `activated_at` (date du jour).
- Phase 2 (plus tard, quand il y a des clients réguliers) : vérification
  automatique des paiements par Edge Function + webhook Stripe, avec la
  clé secrète Stripe mise comme secret dans Supabase — jamais dans le code.

## Correctifs du 3 déc. 2026 (tests du site en ligne)

Tests du 3 déc. 2026 : le site fonctionne dans l'ensemble (démos,
FR/EN, filtres, comptes test, Stripe à 9,99 $ sans payer, « J'ai payé »).
8 points ont été corrigés dans le code local (`index.html`, `app.js`,
`styles.css`) — ils ne sont **pas encore déployés** : il faut pousser ce
dossier sur GitHub (`main`) pour que Cloudflare Pages redéploie.

1. **Abonnement silencieux** : publier / créer un profil / inscrire un
   élevage / accepter sans abonnement actif ne faisait que défiler vers
   la section Abonnement, sans message. Maintenant, un message bien
   visible s'affiche près du bouton cliqué ET dans la section
   Abonnement (« Abonnement requis : 9,99 $/mois… » / « Membership
   required: $9.99/month… »). La règle ne change pas : un seul
   abonnement à 9,99 $/mois donne accès à tout.
2. **Carte Élevage grise** : la carte Leaflet était créée dans une
   section cachée. `map.invalidateSize()` est maintenant appelé quand la
   section Élevage s'affiche, et le conteneur `#map` a une hauteur fixe
   (380 px).
3. **Connexion sans retour** : « Créer mon compte » / « Se connecter »
   affichent maintenant un état de chargement, un message de succès ou
   un message d'erreur, en français et en anglais.
4. **Courriel de confirmation Supabase (réglage Supabase, PAS le code) :
   à corriger par le parent dans le tableau de bord Supabase** :
   Authentication → URL Configuration → **Site URL** =
   `https://coeur-et-museau-gardiennage.pages.dev/` et ajouter cette
   même URL dans **Redirect URLs**. Aujourd'hui le lien de confirmation
   contient `redirect_to=http://localhost:3000` et renverrait vers
   localhost en production.
5. **Bouton « Continuer avec Google » masqué** : le fournisseur Google
   n'est pas activé dans Supabase (il donnait une erreur JSON brute).
   Pour le réactiver : activer Google dans Supabase Auth (Client ID +
   Secret Google Cloud), puis retirer l'attribut `hidden` du bouton
   `#btn-google` dans `index.html`.
6. **Traduction anglaise complétée** : les calendriers sont re-rendus à
   chaque changement de langue (nom du mois et initiales des jours :
   « December 2026 », M T W T F S S, calendrier lundi-premier comme en
   français), les tailles s'affichent « Accepted sizes: Small, Medium,
   Large » et les noms de services des fiches sont traduits
   (Boarding / Visits / Walks).
7. **Bandeau corrigé** : il ne dit plus que le site n'est pas connecté à
   Supabase — Supabase est branché. Il dit seulement que les profils
   marqués « démonstration » sont des exemples.
8. **Tarif gardienne 28 $ → 27 $** : la saisie est maintenant normalisée
   à l'entier le plus proche dès la saisie (`change`) et à
   l'enregistrement (`parseRate`, `Math.round`) : ce qui s'affiche dans
   le champ est exactement ce qui est enregistré. Vérifié : 25, 28, 30
   et 35 restent 25, 28, 30 et 35.
- **Mobile** : la navigation reste sur une seule ligne défilante au lieu
  de passer sur deux lignes.

## Ce qu'il reste à faire (Lo / parent — pas fait ici)

- [x] Créer le dépôt GitHub et y pousser ce code (étape 1) — fait le 3 déc. 2026.
- [ ] **Pousser les correctifs ci-dessus sur GitHub (`main`)** pour que
  Cloudflare Pages redéploie le site.
- [ ] **Corriger le redirect du courriel de confirmation dans Supabase**
  (voir point 4 ci-dessus : Site URL + Redirect URLs =
  `https://coeur-et-museau-gardiennage.pages.dev/`).
- [ ] Activer Google dans Supabase Auth si Lo veut la connexion Google
  (étape 2.2 — demande un Client ID/Secret Google Cloud ; voir point 5).
- [ ] Refaire un test rapide après redéploiement : publier une demande
  sans abonnement (le message doit s'afficher), carte Élevage, FR/EN.
- [ ] (Optionnel) Logo pour Stripe et pour le site, fourni par Lo.
