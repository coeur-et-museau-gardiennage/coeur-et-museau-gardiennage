// Coeur et Museau - Gardiennage — application (statique + Supabase)
// FR par défaut, EN avec le bouton en haut. Aucune carte bancaire
// n'est collectée ici : le paiement passe par le lien Stripe.
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const CFG = window.CM_CONFIG || {};
const STRIPE_URL = CFG.STRIPE_PAYMENT_URL || "https://buy.stripe.com/6oU8wQ3fidlyd7U0WX6AM00";
const SUPABASE_CONFIGURED = CFG.SUPABASE_ANON_KEY && CFG.SUPABASE_ANON_KEY !== "À-REMPLIR" && CFG.SUPABASE_ANON_KEY !== "A-REMPLIR";
let supabase = null;
if (SUPABASE_CONFIGURED) {
  try { supabase = createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY); } catch (e) { console.warn("Supabase non initialisé", e); }
}

// ---------- Villes du Québec (centres approximatifs, pour la carte) ----------
const CITIES = {
  "Montréal": [45.50, -73.57], "Québec": [46.81, -71.21], "Laval": [45.61, -73.71],
  "Gatineau": [45.48, -75.65], "Longueuil": [45.53, -73.52], "Sherbrooke": [45.40, -71.90],
  "Saguenay": [48.43, -71.07], "Lévis": [46.79, -71.18], "Trois-Rivières": [46.35, -72.55],
  "Terrebonne": [45.70, -73.65], "Saint-Jean-sur-Richelieu": [45.31, -73.26],
  "Repentigny": [45.75, -73.45], "Brossard": [45.47, -73.45], "Drummondville": [45.88, -72.48],
  "Saint-Jérôme": [45.78, -74.00], "Granby": [45.40, -72.73], "Blainville": [45.67, -73.88],
  "Saint-Hyacinthe": [45.63, -72.95], "Shawinigan": [46.57, -72.75], "Dollard-des-Ormeaux": [45.49, -73.82],
  "Rimouski": [48.44, -68.53], "Saint-Eustache": [45.55, -73.89], "Mascouche": [45.75, -73.60],
  "Victoriaville": [46.05, -71.96], "Rouyn-Noranda": [48.23, -79.02], "Sorel-Tracy": [46.03, -73.11],
  "Salaberry-de-Valleyfield": [45.25, -74.13], "Boucherville": [45.60, -73.45],
  "Saint-Georges": [46.12, -70.67], "Châteauguay": [45.38, -73.75], "Beloeil": [45.57, -73.20],
  "Alma": [48.55, -71.65], "Saint-Lambert": [45.50, -73.51], "Joliette": [46.02, -73.44],
  "Rivière-du-Loup": [47.83, -69.53],
};
const CITY_LIST = Object.keys(CITIES).sort((a, b) => a.localeCompare(b, "fr"));

// ---------- Données de démonstration (identiques à l'app Muse actuelle) ----------
const DEMO_SITTERS = [
  { id: "demo-s1", name: "Sophie Tremblay", city: "Montréal", bio: "Amoureuse des chiens depuis toujours, je garde à mon domicile avec une grande cour clôturée. Promenades au parc chaque jour et photos envoyées aux propriétaires.", services: "Garde à domicile, promenades, visites", ratePerDay: 35, dogSizes: ["grand", "moyen", "petit"], availabilityDates: ["2026-12-07","2026-12-08","2026-12-09","2026-12-10","2026-12-11","2026-12-12","2026-12-13","2026-12-19","2026-12-20","2026-12-21","2026-12-22","2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-27"], rating: 4.9, reviewsCount: 47, isDemo: true },
  { id: "demo-s2", name: "Marie-Claude Bélanger", city: "Québec", bio: "Retraitée et passionnée des bouledogues français. Je garde un seul chien à la fois, pour lui donner toute mon attention, dans une maison calme sans autres animaux.", services: "Garde à domicile, visites", ratePerDay: 30, dogSizes: ["moyen", "petit"], availabilityDates: ["2026-12-12","2026-12-13","2026-12-19","2026-12-20","2026-12-21","2026-12-22","2026-12-23"], rating: 5.0, reviewsCount: 32, isDemo: true },
  { id: "demo-s3", name: "Karine Lapointe", city: "Laval", bio: "Éducatrice canine en formation, sportive et disponible les fins de semaine. Parfaite pour les chiens énergiques qui ont besoin de bouger : course, parc à chiens et jeux.", services: "Promenades, garde à domicile", ratePerDay: 28, dogSizes: ["grand", "moyen"], availabilityDates: ["2026-12-07","2026-12-08","2026-12-09","2026-12-10","2026-12-11","2026-12-12","2026-12-13"], rating: 4.8, reviewsCount: 21, isDemo: true },
  { id: "demo-s4", name: "Hélène Gagnon", city: "Sherbrooke", bio: "Je garde les petits chiens et les chiens âgés à leur rythme, avec beaucoup de câlins. Expérience avec l'administration de médicaments et les soins quotidiens.", services: "Visites, garde à domicile", ratePerDay: 25, dogSizes: ["moyen", "petit"], availabilityDates: ["2026-12-07","2026-12-08","2026-12-09","2026-12-10","2026-12-11","2026-12-12","2026-12-13","2026-12-14","2026-12-15","2026-12-16","2026-12-17","2026-12-18","2026-12-19","2026-12-20","2026-12-21","2026-12-22","2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-27"], rating: 4.9, reviewsCount: 58, isDemo: true },
  { id: "demo-s5", name: "Julie Moreau", city: "Gatineau", bio: "Travailleuse à domicile, je suis là toute la journée pour tenir compagnie à votre chien. Bilingue français-anglais, je m'adapte à toutes les routines.", services: "Garde à domicile, visites, promenades", ratePerDay: 32, dogSizes: ["grand", "moyen", "petit"], availabilityDates: ["2026-12-19","2026-12-20","2026-12-21","2026-12-22","2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-27"], rating: 4.7, reviewsCount: 15, isDemo: true },
  { id: "demo-s6", name: "Nathalie Roy", city: "Trois-Rivières", bio: "Propriétaire de deux chiens, je sais ce que c'est de partir la tête tranquille. Rapports quotidiens avec photos et vidéos de votre compagnon.", services: "Garde à domicile, promenades", ratePerDay: 27, dogSizes: ["grand", "moyen", "petit"], availabilityDates: ["2026-12-07","2026-12-08","2026-12-09","2026-12-10","2026-12-11"], rating: 4.8, reviewsCount: 26, isDemo: true },
];
const DEMO_REQUESTS = [
  { id: "demo-r1", ownerName: "Famille Côté", dogName: "Biscuit", dogBreed: "Golden retriever, 3 ans", city: "Montréal", service: "garde", neededDates: ["2026-12-19","2026-12-20","2026-12-21","2026-12-22","2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-27"], notes: "Nous partons dans le Sud pour Noël. Biscuit est doux, propre et adore les promenades. Nourriture et jouets fournis.", status: "open", isDemo: true },
  { id: "demo-r2", ownerName: "M. Bergeron", dogName: "Pixel", dogBreed: "Bouledogue français, 2 ans", city: "Québec", service: "visites", neededDates: ["2026-12-12","2026-12-13"], notes: "Deux visites par jour pendant une fin de semaine : repas, eau fraîche et une courte sortie. Pixel est colleux et facile à vivre.", status: "open", isDemo: true },
  { id: "demo-r3", ownerName: "Mme Fontaine", dogName: "Rocky", dogBreed: "Berger australien, 1 an", city: "Laval", service: "promenade", neededDates: ["2026-12-07","2026-12-08","2026-12-09","2026-12-10","2026-12-11"], notes: "Rocky déborde d'énergie ! Une longue promenade en milieu de journée, du lundi au vendredi, pendant que je suis au travail.", status: "open", isDemo: true },
];
const DEMO_BREEDERS = [
  { id: "demo-b1", name: "Élevage des Petits Anges", breed: "Chihuahua", city: "Drummondville", description: "Élevage familial de chihuahuas élevés à la maison, socialisés dès le plus jeune âge. Chiots vendus vaccinés, vermifugés et avec garantie de santé de 2 ans.", contact: "819-555-0142 (numéro de démonstration)", lat: 45.88, lng: -72.48, isDemo: true },
  { id: "demo-b2", name: "Élevage Cœur de Bouledogue", breed: "Bouledogue français", city: "Sherbrooke", description: "Bouledogues français élevés en milieu familial, parents testés pour la santé. Nous prenons le temps de bien choisir les familles pour chaque chiot.", contact: "819-555-0187 (numéro de démonstration)", lat: 45.40, lng: -71.90, isDemo: true },
  { id: "demo-b3", name: "Élevage du Fjord", breed: "Husky sibérien", city: "Saguenay", description: "Huskys sibériens élevés en plein air au Saguenay, habitués aux grands espaces et aux enfants. Chiots prêts à partir à partir de 8 semaines.", contact: "418-555-0119 (numéro de démonstration)", lat: 48.43, lng: -71.07, isDemo: true },
  { id: "demo-b4", name: "Élevage Douceur Royale", breed: "Caniche", city: "Lévis", description: "Caniches toys et miniatures, élevés avec soin dans un environnement calme. Suivi offert aux familles après l'adoption, pour toute la vie du chien.", contact: "418-555-0163 (numéro de démonstration)", lat: 46.79, lng: -71.18, isDemo: true },
];

// ---------- Traductions FR / EN ----------
const T = {
  fr: {
    tagline: "Gardiennage de chien partout au Québec",
    heroTitle: "Trouvez une gardienne de confiance pour votre chien",
    heroText: "Les propriétaires publient leurs besoins, les gardiennes proposent leurs disponibilités. Un seul abonnement donne accès à tout : demandes, gardiennage et Élevage. Premier mois gratuit, ensuite 9,99 $/mois.",
    oneMembership: "Un seul abonnement donne accès à tout — premier mois gratuit, ensuite 9,99 $/mois",
    navHome: "Accueil", navSitters: "Gardiennes", navRequests: "Demandes", navBreeders: "Élevage", navMember: "Abonnement", navAccount: "Mon compte",
    demoBanner: "Profils, demandes et élevages marqués « démonstration » sont des exemples.",
    localBanner: "Site en mode local : la clé Supabase n'est pas encore configurée (voir README.md). Les données sont enregistrées dans ce navigateur seulement.",
    findSitter: "Trouver une gardienne", postRequest: "Publier une demande", becomeSitter: "Devenir gardienne",
    sittersTitle: "Gardiennes au Québec", requestsTitle: "Demandes de garde", breedersTitle: "Élevage au Québec",
    filterCity: "Ville / région", filterAllCities: "Toutes les villes", filterDates: "Dates (à partir du)", filterMaxPrice: "Prix maximum ($/jour)", filterSize: "Taille de chien", filterAllSizes: "Toutes les tailles", filterService: "Service", filterAllServices: "Tous les services", filterBreed: "Race", filterAllBreeds: "Toutes les races", filterApply: "Rechercher", filterReset: "Effacer les filtres",
    sizePetit: "Petit", sizeMoyen: "Moyen", sizeGrand: "Grand",
    serviceGarde: "Garde à domicile", serviceVisites: "Visites", servicePromenade: "Promenades",
    perDay: "$/jour", reviews: "avis", available: "Disponible :", noSitters: "Aucune gardienne ne correspond à ces filtres.",
    open: "Ouverte", accepted: "Acceptée", completed: "Terminée", acceptBtn: "Accepter cette demande", acceptedBy: "Acceptée par",
    neededDays: "Jours demandés :", dog: "Chien", owner: "Propriétaire",
    noRequests: "Aucune demande pour l'instant. Publiez la première !",
    breedersText: "Trouvez un élevage au Québec par race ou par ville. Les épingles sur la carte sont les centres approximatifs des villes.",
    noBreeders: "Aucun élevage ne correspond à cette recherche.",
    noPin: "Pas d'épingle sur la carte : la position exacte de cet élevage n'est pas confirmée.",
    mapCredit: "Carte : © OpenStreetMap, Leaflet",
    addBreeder: "Inscrire mon élevage", addSitter: "Créer mon profil de gardienne", addRequest: "Publier une demande de garde",
    memberTitle: "Abonnement — premier mois gratuit, ensuite 9,99 $/mois", memberText: "Premier mois gratuit, ensuite 9,99 $/mois. Un seul abonnement donne accès à tout : publier des demandes, créer un profil de gardienne et accepter des contrats, et inscrire un élevage. Jamais 9,99 $ par catégorie.",
    payStripe: "Démarrer l'essai gratuit sur Stripe", paidBtn: "J'ai démarré mon essai", paidText: "Après avoir démarré votre essai gratuit sur Stripe, revenez ici et cliquez « J'ai démarré mon essai ». Lo vérifie dans Stripe, puis active votre abonnement. Aucune carte n'est tapée sur ce site.",
    memberPending: "Essai signalé — en attente de vérification par Lo.", memberActive: "Abonnement actif. Merci !", memberNone: "Aucun abonnement actif pour l'instant.",
    needMember: "Abonnement requis : premier mois gratuit, ensuite 9,99 $/mois, pour publier, accepter une demande ou inscrire un élevage. Un seul abonnement donne accès à tout — démarrez votre essai gratuit sur Stripe ci-dessous, puis cliquez « J'ai démarré mon essai ».",
    needLogin: "Connectez-vous d'abord (section Mon compte).",
    sizesAccepted: "Tailles acceptées :",
    authLoading: "En cours…",
    authSignupOk: "Compte créé ! Vérifiez votre courriel pour confirmer votre adresse, puis connectez-vous.",
    authSigninOk: "Connexion réussie !",
    authError: "Erreur : ",
    loginTitle: "Mon compte", loginText: "Créez un compte pour publier une demande, devenir gardienne ou inscrire un élevage.",
    email: "Courriel", password: "Mot de passe", displayName: "Votre nom", city: "Ville",
    signUp: "Créer mon compte", signIn: "Se connecter", signOut: "Se déconnecter", googleBtn: "Continuer avec Google",
    loggedInAs: "Connecté(e) : ", name: "Nom", bio: "Présentation", services: "Services offerts", rate: "Tarif ($/jour)", dogBreed: "Race et âge du chien", dogName: "Nom du chien", notes: "Précisions", breed: "Race", contact: "Contact public", description: "Description",
    save: "Enregistrer", cancel: "Annuler", daysHint: "Cliquez sur les jours pour les cocher (les jours non consécutifs sont permis).",
    saved: "Enregistré !", acceptOk: "Demande acceptée. Contactez le propriétaire pour organiser la garde.",
    privacy: "Politique de confidentialité", terms: "Conditions d'utilisation",
    results: "résultat(s)",
  },
  en: {
    tagline: "Dog sitting all across Quebec",
    heroTitle: "Find a trusted sitter for your dog",
    heroText: "Owners post their needs, sitters share their availability. One single membership gives access to everything: requests, sitting and Breeders. First month free, then $9.99/month.",
    oneMembership: "One single membership gives access to everything — first month free, then $9.99/month",
    navHome: "Home", navSitters: "Sitters", navRequests: "Requests", navBreeders: "Breeders", navMember: "Membership", navAccount: "My account",
    demoBanner: "Profiles, requests and breeders marked “demo” are examples.",
    localBanner: "Local mode: the Supabase key is not configured yet (see README.md). Data is saved in this browser only.",
    findSitter: "Find a sitter", postRequest: "Post a request", becomeSitter: "Become a sitter",
    sittersTitle: "Sitters in Quebec", requestsTitle: "Sitting requests", breedersTitle: "Breeders in Quebec",
    filterCity: "City / region", filterAllCities: "All cities", filterDates: "Dates (from)", filterMaxPrice: "Max price ($/day)", filterSize: "Dog size", filterAllSizes: "All sizes", filterService: "Service", filterAllServices: "All services", filterBreed: "Breed", filterAllBreeds: "All breeds", filterApply: "Search", filterReset: "Clear filters",
    sizePetit: "Small", sizeMoyen: "Medium", sizeGrand: "Large",
    serviceGarde: "Boarding", serviceVisites: "Visits", servicePromenade: "Walks",
    perDay: "$/day", reviews: "reviews", available: "Available:", noSitters: "No sitter matches these filters.",
    open: "Open", accepted: "Accepted", completed: "Completed", acceptBtn: "Accept this request", acceptedBy: "Accepted by",
    neededDays: "Days needed:", dog: "Dog", owner: "Owner",
    noRequests: "No requests yet. Post the first one!",
    breedersText: "Find a breeder in Quebec by breed or city. Map pins are approximate city centres.",
    noBreeders: "No breeder matches this search.",
    noPin: "No pin on the map: this breeder's exact location is not confirmed.",
    mapCredit: "Map: © OpenStreetMap, Leaflet",
    addBreeder: "List my breeder business", addSitter: "Create my sitter profile", addRequest: "Post a sitting request",
    memberTitle: "Membership — first month free, then $9.99/month", memberText: "First month free, then $9.99/month. One single membership gives access to everything: post requests, create a sitter profile and accept contracts, and list a breeder business. Never $9.99 per category.",
    payStripe: "Start your free trial on Stripe", paidBtn: "I started my trial", paidText: "After starting your free trial on Stripe, come back here and click “I started my trial”. Lo checks Stripe, then activates your membership. No card is entered on this site.",
    memberPending: "Trial reported — waiting for Lo to verify it.", memberActive: "Membership active. Thank you!", memberNone: "No active membership yet.",
    needMember: "Membership required: first month free, then $9.99/month, to post, accept a request or list a breeder business. One single membership gives access to everything — start your free trial on Stripe below, then click “I started my trial”.",
    needLogin: "Please sign in first (My account section).",
    sizesAccepted: "Accepted sizes:",
    authLoading: "Working…",
    authSignupOk: "Account created! Check your email to confirm your address, then sign in.",
    authSigninOk: "Signed in!",
    authError: "Error: ",
    loginTitle: "My account", loginText: "Create an account to post a request, become a sitter or list a breeder business.",
    email: "Email", password: "Password", displayName: "Your name", city: "City",
    signUp: "Create my account", signIn: "Sign in", signOut: "Sign out", googleBtn: "Continue with Google",
    loggedInAs: "Signed in as: ", name: "Name", bio: "About", services: "Services offered", rate: "Rate ($/day)", dogBreed: "Dog breed and age", dogName: "Dog's name", notes: "Details", breed: "Breed", contact: "Public contact", description: "Description",
    save: "Save", cancel: "Cancel", daysHint: "Click days to check them (non-consecutive days are allowed).",
    saved: "Saved!", acceptOk: "Request accepted. Contact the owner to arrange the sitting.",
    privacy: "Privacy policy", terms: "Terms of use",
    results: "result(s)",
  },
};
let lang = localStorage.getItem("cm-lang") || "fr";
const t = (k) => (T[lang] && T[lang][k]) || T.fr[k] || k;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtDate = (d) => { try { return new Date(d + "T12:00:00").toLocaleDateString(lang === "fr" ? "fr-CA" : "en-CA", { day: "numeric", month: "short" }); } catch (e) { return d; } };

// ---------- État ----------
const state = {
  user: null,
  membership: null, // null | 'pending' | 'active'
  sitters: [...DEMO_SITTERS],
  requests: [...DEMO_REQUESTS],
  breeders: [...DEMO_BREEDERS],
  filters: { city: "", from: "", maxPrice: "", size: "", service: "" },
  breederFilters: { breed: "", city: "" },
  map: null, mapMarkers: [],
};
const LS_KEY = "cm-local-data-v1";
function loadLocal() {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_KEY) || "{}");
    if (raw.sitters) state.sitters = [...DEMO_SITTERS, ...raw.sitters];
    if (raw.requests) state.requests = [...DEMO_REQUESTS, ...raw.requests];
    if (raw.breeders) state.breeders = [...DEMO_BREEDERS, ...raw.breeders];
    if (raw.membership) state.membership = raw.membership;
  } catch (e) { /* local vide */ }
}
function saveLocal() {
  const mine = {
    sitters: state.sitters.filter((s) => !s.isDemo),
    requests: state.requests.filter((r) => !r.isDemo),
    breeders: state.breeders.filter((b) => !b.isDemo),
    membership: state.membership,
  };
  localStorage.setItem(LS_KEY, JSON.stringify(mine));
}
const canPost = () => state.membership === "active" || (!SUPABASE_CONFIGURED && state.membership === "pending");
// En mode local (avant Supabase), un paiement signalé débloque la
// publication pour tester ; en mode Supabase, seule "active" compte.
function hasActiveMembership() {
  return SUPABASE_CONFIGURED ? state.membership === "active" : (state.membership === "active" || state.membership === "pending");
}

// ---------- Chargement des données ----------
async function loadData() {
  loadLocal();
  if (!supabase) return;
  try {
    const [s, r, b] = await Promise.all([
      supabase.from("sitters").select("*").order("created_at", { ascending: false }),
      supabase.from("requests").select("*").order("created_at", { ascending: false }),
      supabase.from("breeders").select("*").order("created_at", { ascending: false }),
    ]);
    const mapSitter = (x) => ({ id: x.id, name: x.name, city: x.city, bio: x.bio, services: x.services, ratePerDay: Number(x.rate_per_day), dogSizes: x.dog_sizes || [], availabilityDates: (x.availability_dates || []).map(String), rating: x.rating, reviewsCount: x.reviews_count, isDemo: !!x.is_demo });
    const mapReq = (x) => ({ id: x.id, ownerName: x.owner_name, dogName: x.dog_name, dogBreed: x.dog_breed, city: x.city, service: x.service, neededDates: (x.needed_dates || []).map(String), notes: x.notes, status: x.status, acceptedByName: x.accepted_by_name, isDemo: !!x.is_demo });
    const mapBreeder = (x) => ({ id: x.id, name: x.name, breed: x.breed, city: x.city, description: x.description, contact: x.contact, lat: x.lat, lng: x.lng, isDemo: !!x.is_demo });
    if (!s.error && s.data) state.sitters = [...s.data.map(mapSitter), ...state.sitters.filter((x) => x.isDemo && !s.data.some((y) => y.is_demo))];
    if (!r.error && r.data) state.requests = [...r.data.map(mapReq), ...state.requests.filter((x) => x.isDemo && !r.data.some((y) => y.is_demo))];
    if (!b.error && b.data) state.breeders = [...b.data.map(mapBreeder), ...state.breeders.filter((x) => x.isDemo && !b.data.some((y) => y.is_demo))];
    // Si la base est vide, les démos locales restent affichées.
  } catch (e) { console.warn("Lecture Supabase impossible, mode local", e); }
}
async function refreshMembership() {
  if (!supabase || !state.user) { state.membership = state.membership || null; return; }
  const { data } = await supabase.from("memberships").select("status").eq("user_id", state.user.id).maybeSingle();
  if (data) state.membership = data.status;
}

// ---------- Navigation ----------
const PAGES = ["home", "sitters", "requests", "breeders", "member", "account"];
function showPage(p) {
  const page = PAGES.includes(p) ? p : "home";
  document.querySelectorAll("section.page").forEach((s) => s.classList.toggle("active", s.id === "page-" + page));
  document.querySelectorAll("nav.main button[data-page]").forEach((b) => b.classList.toggle("active", b.dataset.page === page));
  if (page === "breeders") {
    // La carte Leaflet est créée alors que sa section est cachée
    // (display:none) : sans invalidateSize, les tuiles restent grises
    // et les marqueurs invisibles. On (re)crée la carte puis on force
    // Leaflet à recalculer la taille une fois la section visible.
    setTimeout(() => { initMap(); if (state.map) state.map.invalidateSize(); }, 100);
  }
  window.scrollTo({ top: 0 });
}
function setLang(l) {
  lang = l; localStorage.setItem("cm-lang", l);
  document.documentElement.lang = l === "fr" ? "fr-CA" : "en-CA";
  applyI18n(); renderAll();
}
function applyI18n() {
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
  populateSelects();
  document.getElementById("lang-btn").textContent = lang === "fr" ? "EN" : "FR";
  document.getElementById("demo-banner").style.display = "block";
  document.getElementById("local-banner").style.display = SUPABASE_CONFIGURED ? "none" : "block";
}

// ---------- Calendrier (jours à cocher, non consécutifs permis) ----------
function calendarHTML(containerId, selected, monthOffset) {
  const base = new Date(); base.setDate(1); base.setMonth(base.getMonth() + monthOffset);
  const y = base.getFullYear(), m = base.getMonth();
  const monthName = base.toLocaleDateString(lang === "fr" ? "fr-CA" : "en-CA", { month: "long", year: "numeric" });
  const firstDow = (new Date(y, m, 1).getDay() + 6) % 7; // lundi = 0
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const dows = lang === "fr" ? ["L", "M", "M", "J", "V", "S", "D"] : ["M", "T", "W", "T", "F", "S", "S"];
  let cells = dows.map((d) => `<div class="dow">${d}</div>`).join("");
  for (let i = 0; i < firstDow; i++) cells += `<div class="day empty"></div>`;
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const date = new Date(y, m, d);
    const past = date < today;
    cells += `<div class="day ${selected.includes(iso) ? "sel" : ""} ${past ? "past" : ""}" data-date="${iso}" data-cal="${containerId}">${d}</div>`;
  }
  return `<div class="calendar"><div class="cal-head">
    <button type="button" class="btn small ghost" data-cal-nav="${containerId}|-1">‹</button>
    <span>${monthName}</span>
    <button type="button" class="btn small ghost" data-cal-nav="${containerId}|1">›</button></div>
    <div class="cal-grid">${cells}</div></div>`;
}
const calState = {}; // containerId -> { selected: [], offset: 0 }
function renderCalendar(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const st = calState[containerId] || (calState[containerId] = { selected: [], offset: 0 });
  el.innerHTML = calendarHTML(containerId, st.selected, st.offset);
}
document.addEventListener("click", (e) => {
  const day = e.target.closest(".day[data-date]:not(.past):not(.empty)");
  if (day) {
    const st = calState[day.dataset.cal]; const d = day.dataset.date;
    st.selected = st.selected.includes(d) ? st.selected.filter((x) => x !== d) : [...st.selected, d].sort();
    renderCalendar(day.dataset.cal); return;
  }
  const nav = e.target.closest("[data-cal-nav]");
  if (nav) {
    const [id, delta] = nav.dataset.calNav.split("|");
    calState[id].offset = Math.max(0, Math.min(11, calState[id].offset + Number(delta)));
    renderCalendar(id);
  }
});

// ---------- Rendu ----------
function initials(name) { return name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase(); }
function demoBadge(x) { return x.isDemo ? ` <span class="badge-demo">${lang === "fr" ? "démonstration" : "demo"}</span>` : ""; }
function sizeLabel(s) { return t("size" + s.charAt(0).toUpperCase() + s.slice(1)); }
function serviceLabel(s) { return t("service" + s.charAt(0).toUpperCase() + s.slice(1)); }
// Traduit les noms de services affichés sur les fiches (les données
// démo et les saisies libres sont en français) : chaque morceau est
// reconnu par ses mots-clés FR/EN puis affiché dans la langue active.
// Un morceau non reconnu est affiché tel quel.
function translateServices(str) {
  return String(str || "").split(",").map((part) => {
    const p = part.trim().toLowerCase();
    for (const [key, kws] of Object.entries(SERVICE_KEYWORDS)) {
      if (kws.some((k) => p.includes(k))) return serviceLabel(key);
    }
    return part.trim();
  }).filter(Boolean).join(", ");
}
// Mots-clés FR/EN présents dans les textes de services, pour le filtre
// (indépendant de la langue d'affichage).
const SERVICE_KEYWORDS = {
  garde: ["garde à domicile", "boarding"],
  visites: ["visites", "visits"],
  promenade: ["promenades", "walks"],
};

function renderSitters() {
  const f = state.filters;
  const list = state.sitters.filter((s) =>
    (!f.city || s.city === f.city) &&
    (!f.maxPrice || s.ratePerDay <= Number(f.maxPrice)) &&
    (!f.size || s.dogSizes.includes(f.size)) &&
    (!f.service || SERVICE_KEYWORDS[f.service].some((k) => s.services.toLowerCase().includes(k))) &&
    (!f.from || s.availabilityDates.some((d) => d >= f.from)));
  const el = document.getElementById("sitter-list");
  el.innerHTML = list.length ? list.map((s) => `<article class="card">
    <div class="avatar">${esc(initials(s.name))}</div>
    <h3>${esc(s.name)}${demoBadge(s)}</h3>
    <p class="meta">${esc(s.city)} · <strong>${s.ratePerDay} ${t("perDay")}</strong>${s.rating ? ` · ★ ${s.rating} (${s.reviewsCount} ${t("reviews")})` : ""}</p>
    <p class="meta">${esc(translateServices(s.services))}</p>
    <p>${esc(s.bio)}</p>
    <p class="meta">${t("sizesAccepted")} ${s.dogSizes.map(sizeLabel).join(", ")}</p>
    <p class="meta">${t("available")} ${s.availabilityDates.slice(0, 8).map(fmtDate).join(", ")}${s.availabilityDates.length > 8 ? "…" : ""}</p>
  </article>`).join("") : `<p>${t("noSitters")}</p>`;
  document.getElementById("sitter-count").textContent = `${list.length} ${t("results")}`;
}
function renderRequests() {
  const el = document.getElementById("request-list");
  const list = [...state.requests].sort((a, b) => (a.status === "open" ? 0 : 1) - (b.status === "open" ? 0 : 1));
  el.innerHTML = list.length ? list.map((r) => `<article class="card">
    <h3>${esc(r.dogName)}${demoBadge(r)}</h3>
    <p class="meta"><span class="badge-status ${r.status}">${t(r.status)}</span> · ${esc(r.city)} · ${serviceLabel(r.service)}</p>
    <p class="meta">${t("dog")} : ${esc(r.dogBreed)} · ${t("owner")} : ${esc(r.ownerName)}</p>
    <p class="meta">${t("neededDays")} ${r.neededDates.map(fmtDate).join(", ")}</p>
    <p>${esc(r.notes)}</p>
    ${r.acceptedByName ? `<p class="meta">${t("acceptedBy")} ${esc(r.acceptedByName)}</p>` : ""}
    ${r.status === "open" ? `<button class="btn small" data-accept="${r.id}">${t("acceptBtn")}</button>` : ""}
  </article>`).join("") : `<p>${t("noRequests")}</p>`;
}
function renderBreeders() {
  const f = state.breederFilters;
  const list = state.breeders.filter((b) =>
    (!f.breed || b.breed === f.breed) && (!f.city || b.city === f.city));
  const el = document.getElementById("breeder-list");
  el.innerHTML = list.length ? list.map((b) => `<article class="card">
    <h3>${esc(b.name)}${demoBadge(b)}</h3>
    <p class="meta">${esc(b.breed)} · ${esc(b.city)}</p>
    <p>${esc(b.description)}</p>
    <p class="meta">${esc(b.contact)}</p>
    ${(!b.lat || !b.lng) ? `<p class="meta">${t("noPin")}</p>` : ""}
  </article>`).join("") : `<p>${t("noBreeders")}</p>`;
  document.getElementById("breeder-count").textContent = `${list.length} ${t("results")}`;
  renderMap(list);
}
function renderMembership() {
  const el = document.getElementById("member-status");
  if (!el) return;
  el.innerHTML = state.membership === "active" ? `<div class="notice ok">${t("memberActive")}</div>`
    : state.membership === "pending" ? `<div class="notice warn">${t("memberPending")}</div>`
    : `<div class="notice">${t("memberNone")}</div>`;
}
function renderAccount() {
  const el = document.getElementById("account-box");
  if (!el) return;
  el.innerHTML = state.user
    ? `<p>${t("loggedInAs")}<strong>${esc(state.user.email || "")}</strong></p><button class="btn ghost" id="btn-signout">${t("signOut")}</button>`
    : `<p>${t("loginText")}</p>`;
  document.getElementById("auth-forms").style.display = state.user ? "none" : "grid";
  const so = document.getElementById("btn-signout");
  if (so) so.onclick = async () => { if (supabase) await supabase.auth.signOut(); state.user = null; state.membership = null; renderAll(); };
}
function renderAll() {
  renderSitters(); renderRequests(); renderBreeders(); renderMembership(); renderAccount();
  // Les calendriers sont rendus une fois au démarrage avec la langue
  // de l'époque : il faut les re-rendre à chaque changement de langue,
  // sinon le nom du mois et les initiales des jours restent en français.
  renderCalendar("cal-sitter"); renderCalendar("cal-request");
}

// ---------- Carte Élevage (Leaflet + OpenStreetMap, gratuit) ----------
function initMap() { renderMap(state.breeders.filter((b) => (!state.breederFilters.breed || b.breed === state.breederFilters.breed) && (!state.breederFilters.city || b.city === state.breederFilters.city))); }
function renderMap(list) {
  const el = document.getElementById("map");
  if (!el || typeof L === "undefined") return;
  if (!state.map) {
    state.map = L.map("map").setView([46.8, -71.2], 6);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap" }).addTo(state.map);
  }
  state.mapMarkers.forEach((m) => m.remove()); state.mapMarkers = [];
  list.filter((b) => b.lat && b.lng).forEach((b) => {
    const m = L.marker([b.lat, b.lng]).addTo(state.map)
      .bindPopup(`<strong>${esc(b.name)}</strong><br>${esc(b.breed)} — ${esc(b.city)}`);
    state.mapMarkers.push(m);
  });
  if (state.mapMarkers.length) {
    const group = L.featureGroup(state.mapMarkers);
    state.map.setView(group.getBounds().getCenter(), state.mapMarkers.length === 1 ? 10 : 6);
  }
  // Si la carte vient d'apparaître (section Élevage affichée), forcer
  // le recalcul de sa taille pour que tuiles et marqueurs se chargent.
  if (el.offsetParent !== null) state.map.invalidateSize();
}

// ---------- Formulaires ----------
function cityOptions(selected) {
  return `<option value="">${t("filterAllCities")}</option>` + CITY_LIST.map((c) => `<option ${c === selected ? "selected" : ""}>${c}</option>`).join("");
}
function populateSelects() {
  const fc = document.getElementById("f-city"); if (fc) fc.innerHTML = cityOptions(state.filters.city);
  const fs = document.getElementById("f-size"); if (fs) { fs.innerHTML = `<option value="">${t("filterAllSizes")}</option>` + ["petit", "moyen", "grand"].map((s) => `<option value="${s}">${sizeLabel(s)}</option>`).join(""); fs.value = state.filters.size; }
  const fv = document.getElementById("f-service"); if (fv) { fv.innerHTML = `<option value="">${t("filterAllServices")}</option>` + ["garde", "visites", "promenade"].map((s) => `<option value="${s}">${serviceLabel(s)}</option>`).join(""); fv.value = state.filters.service; }
  const bb = document.getElementById("bf-breed"); if (bb) { bb.innerHTML = `<option value="">${t("filterAllBreeds")}</option>` + [...new Set(state.breeders.map((b) => b.breed))].sort().map((b) => `<option>${b}</option>`).join(""); bb.value = state.breederFilters.breed; }
  const bc = document.getElementById("bf-city"); if (bc) bc.innerHTML = cityOptions(state.breederFilters.city);
  document.querySelectorAll("#form-sitter select[name=city], #form-request select[name=city], #form-breeder select[name=city]").forEach((sel) => { sel.innerHTML = CITY_LIST.map((c) => `<option>${c}</option>`).join(""); });
}
function bindForms() {
  populateSelects();

  document.getElementById("btn-filter").onclick = () => {
    state.filters = { city: document.getElementById("f-city").value, from: document.getElementById("f-from").value, maxPrice: document.getElementById("f-max").value, size: document.getElementById("f-size").value, service: document.getElementById("f-service").value };
    renderSitters();
  };
  document.getElementById("btn-filter-reset").onclick = () => {
    state.filters = { city: "", from: "", maxPrice: "", size: "", service: "" };
    ["f-city", "f-from", "f-max", "f-size", "f-service"].forEach((id) => { document.getElementById(id).value = ""; });
    renderSitters();
  };
  document.getElementById("btn-bfilter").onclick = () => {
    state.breederFilters = { breed: document.getElementById("bf-breed").value, city: document.getElementById("bf-city").value };
    renderBreeders();
  };
  document.getElementById("btn-bfilter-reset").onclick = () => {
    state.breederFilters = { breed: "", city: "" };
    document.getElementById("bf-breed").value = ""; document.getElementById("bf-city").value = "";
    renderBreeders();
  };

  // Calendriers des formulaires
  renderCalendar("cal-sitter"); renderCalendar("cal-request");

  // Tarif gardienne : normaliser dès la saisie (arrondi à l'entier),
  // pour que le champ affiche exactement ce qui sera enregistré.
  const rateInput = document.querySelector('#form-sitter input[name="rate"]');
  if (rateInput) rateInput.addEventListener("change", () => { rateInput.value = String(parseRate(rateInput.value)); });

  document.getElementById("form-sitter").addEventListener("submit", async (e) => { e.preventDefault(); await submitSitter(new FormData(e.target)); });
  document.getElementById("form-request").addEventListener("submit", async (e) => { e.preventDefault(); await submitRequest(new FormData(e.target)); });
  document.getElementById("form-breeder").addEventListener("submit", async (e) => { e.preventDefault(); await submitBreeder(new FormData(e.target)); });

  // Abonnement
  document.getElementById("btn-stripe").href = STRIPE_URL;
  document.getElementById("btn-paid").onclick = async () => {
    if (!state.user && supabase) { showNotice("member-gate-notice", "needLogin"); showPage("account"); return; }
    state.membership = "pending"; saveLocal();
    if (supabase && state.user) {
      await supabase.from("memberships").upsert({ user_id: state.user.id, member_name: state.user.email, status: "pending", paid_at: new Date().toISOString() }, { onConflict: "user_id" });
    }
    renderMembership();
  };

  // Auth — avec retour visuel (chargement, succès, erreur), pas de alert()
  const authStatus = document.getElementById("auth-status");
  function setAuthStatus(kind, text) {
    if (!authStatus) return;
    authStatus.hidden = !text;
    authStatus.className = "notice" + (kind === "ok" ? " ok" : kind === "error" ? " warn" : "");
    authStatus.textContent = text || "";
  }
  function setAuthBusy(busy, labelKey) {
    const su = document.getElementById("btn-signup"), si = document.getElementById("btn-signin");
    su.disabled = busy; si.disabled = busy;
    su.textContent = busy ? t("authLoading") : t("signUp");
    si.textContent = busy ? t("authLoading") : t("signIn");
  }
  document.getElementById("btn-signup").onclick = async () => {
    const email = document.getElementById("auth-email").value.trim();
    const pw = document.getElementById("auth-password").value;
    if (!supabase) { setAuthStatus("error", t("localBanner")); return; }
    setAuthBusy(true); setAuthStatus("", t("authLoading"));
    const { data, error } = await supabase.auth.signUp({ email, password: pw });
    setAuthBusy(false);
    if (error) { setAuthStatus("error", t("authError") + error.message); return; }
    if (data.session?.user) { state.user = data.session.user; await refreshMembership(); renderAll(); }
    setAuthStatus("ok", t("authSignupOk"));
  };
  document.getElementById("btn-signin").onclick = async () => {
    const email = document.getElementById("auth-email").value.trim();
    const pw = document.getElementById("auth-password").value;
    if (!supabase) { setAuthStatus("error", t("localBanner")); return; }
    setAuthBusy(true); setAuthStatus("", t("authLoading"));
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: pw });
    setAuthBusy(false);
    if (error) { setAuthStatus("error", t("authError") + error.message); return; }
    state.user = data.user; await refreshMembership(); renderAll();
    setAuthStatus("ok", t("authSigninOk"));
  };
  // Bouton Google masqué dans index.html : le fournisseur Google n'est
  // pas activé dans Supabase (il donnerait une erreur JSON brute).
  // Pour le réactiver : activer Google dans Supabase Auth, puis retirer
  // l'attribut hidden du bouton #btn-google dans index.html.
  const googleBtn = document.getElementById("btn-google");
  if (googleBtn) googleBtn.onclick = async () => {
    if (!supabase) { setAuthStatus("error", t("localBanner")); return; }
    await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.href } });
  };

  // Accepter une demande
  document.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-accept]");
    if (!btn) return;
    if (!state.user && supabase) { showNotice("gate-accept", "needLogin"); showPage("account"); return; }
    if (!hasActiveMembership()) { showNotice("gate-accept", "needMember"); showPage("member"); return; }
    const req = state.requests.find((r) => String(r.id) === btn.dataset.accept);
    if (!req) return;
    const name = state.user ? (state.user.email || "Gardienne") : "Gardienne";
    req.status = "accepted"; req.acceptedByName = name; saveLocal();
    if (supabase && state.user) await supabase.from("requests").update({ status: "accepted", accepted_by: state.user.id, accepted_by_name: name }).eq("id", req.id);
    renderRequests(); alert(t("acceptOk"));
  });
}
// ---------- Messages visibles (abonnement / connexion) ----------
// L'ancien code n'affichait qu'un alert() puis changeait de page : sur
// mobile l'alerte pouvait passer inaperçue et l'utilisateur ne savait
// pas pourquoi rien n'était enregistré. On affiche maintenant un message
// bien visible près du bouton cliqué ET dans la section Abonnement
// (ou Mon compte pour la connexion), et le message reste affiché quand
// on revient sur le formulaire.
function showNotice(noticeId, key) {
  const msg = t(key);
  if (noticeId) {
    const n = document.getElementById(noticeId);
    if (n) { n.textContent = msg; n.hidden = false; n.scrollIntoView({ block: "nearest" }); }
  }
  // Miroir dans la section concernée, pour que le message soit visible
  // aussi après la navigation.
  const mirrorId = key === "needLogin" ? "account-gate-notice" : "member-gate-notice";
  const m = document.getElementById(mirrorId);
  if (m) { m.textContent = msg; m.hidden = false; }
}
async function guardPost(noticeId) {
  if (!state.user && supabase) { showNotice(noticeId, "needLogin"); showPage("account"); return false; }
  if (!hasActiveMembership()) { showNotice(noticeId, "needMember"); showPage("member"); return false; }
  return true;
}
// Tarif ($/jour) : le champ est un <input type="number" step="1">.
// On normalise à l'entier le plus proche, sans décimale cachée : la
// valeur affichée dans le champ est toujours celle qui sera enregistrée
// (le test du 3 déc. a vu 28 $ devenir 27 $ après la saisie).
function parseRate(raw) {
  const text = String(raw ?? "").trim().replace(",", ".");
  if (!text) return 30; // champ vide : tarif par défaut
  const n = Number(text);
  if (!Number.isFinite(n) || n < 0) return 30;
  return Math.round(n);
}
async function submitSitter(fd) {
  if (!(await guardPost("gate-sitter"))) return;
  const s = { id: "local-" + Date.now(), name: fd.get("name"), city: fd.get("city"), bio: fd.get("bio"), services: fd.get("services"), ratePerDay: parseRate(fd.get("rate")), dogSizes: fd.getAll("sizes"), availabilityDates: [...(calState["cal-sitter"]?.selected || [])], rating: null, reviewsCount: 0, isDemo: false };
  state.sitters.unshift(s); saveLocal();
  if (supabase && state.user) await supabase.from("sitters").insert({ owner_id: state.user.id, name: s.name, city: s.city, bio: s.bio, services: s.services, rate_per_day: s.ratePerDay, dog_sizes: s.dogSizes, availability_dates: s.availabilityDates });
  renderSitters(); showPage("sitters"); alert(t("saved"));
}
async function submitRequest(fd) {
  if (!(await guardPost("gate-request"))) return;
  const dates = [...(calState["cal-request"]?.selected || [])];
  const r = { id: "local-" + Date.now(), ownerName: fd.get("owner"), dogName: fd.get("dogName"), dogBreed: fd.get("dogBreed"), city: fd.get("city"), service: fd.get("service"), neededDates: dates, notes: fd.get("notes"), status: "open", isDemo: false };
  state.requests.unshift(r); saveLocal();
  if (supabase && state.user) await supabase.from("requests").insert({ owner_id: state.user.id, owner_name: r.ownerName, dog_name: r.dogName, dog_breed: r.dogBreed, city: r.city, service: r.service, needed_dates: dates, notes: r.notes });
  renderRequests(); showPage("requests"); alert(t("saved"));
}
async function submitBreeder(fd) {
  if (!(await guardPost("gate-breeder"))) return;
  const city = fd.get("city"); const coords = CITIES[city] || null;
  const b = { id: "local-" + Date.now(), name: fd.get("name"), breed: fd.get("breed"), city, description: fd.get("description"), contact: fd.get("contact"), lat: coords ? coords[0] : null, lng: coords ? coords[1] : null, isDemo: false };
  state.breeders.unshift(b); saveLocal();
  if (supabase && state.user) await supabase.from("breeders").insert({ owner_id: state.user.id, name: b.name, breed: b.breed, city: b.city, description: b.description, contact: b.contact, lat: b.lat, lng: b.lng });
  renderBreeders(); showPage("breeders"); alert(t("saved"));
}

// ---------- Compteur de visites (gratuit, Supabase, sans cookie) ----------
// Une visite par session de navigation, aucune donnée personnelle.
async function logVisit() {
  if (!supabase) return;
  try {
    if (!sessionStorage.getItem("cm-visit-logged")) {
      await supabase.from("visits").insert({ page: "home" });
      sessionStorage.setItem("cm-visit-logged", "1");
    }
    const { count } = await supabase.from("visits").select("*", { count: "exact", head: true });
    const el = document.getElementById("visit-count");
    if (el && count !== null) el.textContent = (lang === "fr" ? "Visites : " : "Visits: ") + count;
  } catch (e) { console.warn("Compteur de visites indisponible", e); }
}

// ---------- Démarrage ----------
document.addEventListener("DOMContentLoaded", async () => {
  document.querySelectorAll("nav.main button[data-page]").forEach((b) => { b.onclick = () => showPage(b.dataset.page); });
  document.querySelectorAll("[data-goto]").forEach((b) => { b.onclick = () => showPage(b.dataset.goto); });
  document.getElementById("lang-btn").onclick = () => setLang(lang === "fr" ? "en" : "fr");
  window.addEventListener("hashchange", () => showPage(location.hash.replace("#", "")));
  await loadData();
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    state.user = data.session?.user || null;
    await refreshMembership();
    supabase.auth.onAuthStateChange((_e, session) => { state.user = session?.user || null; refreshMembership().then(renderAll); });
  }
  applyI18n(); bindForms(); renderAll();
  logVisit();
  showPage(location.hash.replace("#", "") || "home");
});
