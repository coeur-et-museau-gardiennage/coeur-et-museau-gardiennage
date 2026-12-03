// ============================================================
// Coeur et Museau - Gardiennage — configuration
// ------------------------------------------------------------
// REMPLIR AVANT LE DÉPLOIEMENT (voir README.md, étape 2) :
//   1. Dans Supabase (tableau de bord du projet
//      "coeur-et-museau-gardiennage") : Settings > API
//      - SUPABASE_URL : https://mpepylqppcyiukgwpqyd.supabase.co
//        (déjà remplie ci-dessous — c'est l'URL publique du projet)
//      - SUPABASE_ANON_KEY : copier la clé "anon public" ici.
//        C'est une clé PUBLIQUE : elle peut apparaître dans le code
//        du site. Elle ne donne accès qu'à ce que les règles RLS
//        (voir schema.sql) autorisent.
//   2. NE JAMAIS mettre ici la clé "service_role" (secrète) ni
//      aucune clé secrète Stripe. Elles ne vont jamais dans le
//      code du site.
//   3. Tant que SUPABASE_ANON_KEY vaut "À-REMPLIR", le site
//      fonctionne en MODE DÉMO LOCAL : les données d'exemple
//      s'affichent, les formulaires sont enregistrés dans le
//      navigateur (localStorage) et un bandeau l'indique.
// ============================================================
window.CM_CONFIG = {
  SUPABASE_URL: "https://mpepylqppcyiukgwpqyd.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1wZXB5bHFwcGN5aXVrZ3dwcXlkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNDI4MTYsImV4cCI6MjExMTgxODgxNn0.a8Q5P8ar2_rr6zEkCcm8dHcz6oZgI2-u3kIGvTBNJ9E", // clé "anon public" de Supabase, récupérée le 3 déc. 2026
  STRIPE_PAYMENT_URL: "https://buy.stripe.com/6oU8wQ3fidlyd7U0WX6AM00",
  MEMBERSHIP_PRICE_CAD: 9.99,
};
