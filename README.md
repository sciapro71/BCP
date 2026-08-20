# Bourgogne Cars Prestige — site officiel

Site premium sur mesure pour **BOURGOGNE CARS PRESTIGE** (BCP), maison
automobile implantée à Marmagne (Saône-et-Loire, Bourgogne) depuis le
2 janvier 2014 — automobiles sportives, de prestige et de collection.

Stack : Next.js (App Router) · TypeScript strict · Tailwind CSS 4 ·
Sketchfab Viewer API (BMW M3 E30 du hero) · Zod · Resend · next/image ·
Lucide.

---

## Démarrage

```bash
npm install
npm run dev        # développement → http://localhost:3000
npm run build      # build de production
npm run start      # serveur de production
npm run lint       # ESLint
npm run typecheck  # TypeScript
```

Compatible Vercel sans configuration particulière (voir « Déploiement »).

---

## Architecture

```
assets/originals/          Captures d'écran fournies par le client (INTOUCHÉES)
public/images/             Images traitées (WebP/AVIF/JPEG) + image Open Graph
scripts/
  process-images.mjs       Recadrage/optimisation des images fournies
  visual-test.mjs          Captures Playwright multi-viewports
src/
  config/site.ts           ⚠️ SOURCE DE VÉRITÉ entreprise + TODO client
  config/sketchfab-models.ts  BMW M3 E30 du hero (modèles + crédits + priorité)
  data/vehicles.ts         Inventaire (fiches de démonstration pour l'instant)
  lib/vehicles/            Schéma zod + couche d'accès (CMS-ready)
  lib/forms/               Schémas zod partagés + envoi Resend + helpers API
  components/
    hero/                  Hero (titre + BMW M3 E30 via lecteur Sketchfab)
    vehicles/              Cartes, filtres, galerie, rotation 360°, partage
    forms/                 Contact, vente (3 étapes), recherche
    layout/, ui/           Header, footer, primitives éditoriales
  app/                     Pages App Router + routes API + SEO (sitemap, robots)
```

---

## Informations client encore manquantes (TODO)

Centralisées dans `src/config/site.ts` — **ne jamais inventer ces valeurs** :

- Téléphone officiel, e-mail de contact, horaires d'ouverture.
- URLs vérifiées des réseaux sociaux (Facebook, Instagram…).
- Domaine définitif du site (`NEXT_PUBLIC_SITE_URL`).
- Mentions légales : capital social, ville du RCS, n° TVA, directeur de la
  publication, hébergeur (validation juridique requise avant mise en ligne).
- Logo / charte graphique officiels (un mot-symbole + monogramme provisoires
  sont en place : `src/components/ui/Wordmark.tsx`).
- Stock réel de véhicules (voir ci-dessous).
- Modèle 3D définitif (voir ci-dessous).

---

## Ajouter une voiture au stock

1. Ouvrir `src/data/vehicles.ts` et dupliquer une entrée en renseignant les
   champs réels ; mettre `demo: false` et un `status` réel
   (`disponible` / `reserve` / `vendu`). Le schéma zod
   (`src/lib/vehicles/schema.ts`) valide chaque fiche au build.
2. Déposer les photos dans `public/images/vehicules/<slug>/` et les lister
   dans `gallery` (src, alt, width, height).
3. Optionnel — vue 360° : déposer 24 à 48 vues prises sur plateau dans
   `public/images/vehicules/<slug>/360/` et les lister dans `rotation360`
   (le composant apparaît automatiquement).
4. Quand le premier véhicule réel est saisi, passer `showDemoVehicles` à
   `false` dans `src/config/site.ts` pour masquer les fiches de démonstration.

Brancher un CMS (Sanity, Supabase…) : réimplémenter les fonctions de
`src/lib/vehicles/queries.ts` — le reste du site ne dépend que de cette
interface et du schéma zod.

---

## La 3D du hero (BMW M3 E30 via Sketchfab)

La voiture du hero est une **BMW M3 E30** servie par le **Viewer API
officiel de Sketchfab** — aucun fichier 3D dans le dépôt. Trois modèles sous
licence **CC Attribution** (vérifiée) sont configurés dans
`src/config/sketchfab-models.ts` et essayés dans l'ordre ; si l'un échoue,
le suivant prend le relais, et si tout échoue le hero reste entier sur son
fond de studio (aucun écran vide, aucun message technique).

- Le crédit du modèle réellement affiché apparaît sous la scène et sur
  `/credits` ; l'attribution intégrée au lecteur Sketchfab est conservée
  (obligatoire).
- Sur mobile, le lecteur est inerte tant que le visiteur n'a pas touché
  « Explorer la M3 en 3D » (le défilement reste normal) ; « Revenir au
  site » le désactive.
- `prefers-reduced-motion` désactive l'auto-rotation et le parallaxe.

Pour changer de modèle : ajouter/réordonner une entrée dans
`E30_MODELS` (uid Sketchfab + titre + auteur + URL + licence **vérifiée** —
bannir Non-Commercial / Editorial / licence inconnue), puis mettre à jour
`THIRD_PARTY_ASSETS.md`. Rien d'autre à toucher.

---

## Activer l'envoi des formulaires (Resend)

Sans configuration, les formulaires n'inventent **jamais** un envoi réussi :
ils affichent un message honnête et conservent la saisie du visiteur.

1. Créer un compte [Resend](https://resend.com) et vérifier le domaine.
2. Copier `.env.example` vers `.env.local` (ou variables Vercel) :

```bash
RESEND_API_KEY=re_xxx
CONTACT_TO_EMAIL=contact@domaine-du-client.fr
CONTACT_FROM_EMAIL=site@domaine-du-client.fr
```

Les trois formulaires (contact, vente, recherche) partagent la même
mécanique : validation zod côté client **et** serveur
(`src/lib/forms/schemas.ts`), routes `src/app/api/*/route.ts`.

Photographies du formulaire de vente : les noms de fichiers accompagnent la
demande ; pour transférer les fichiers eux-mêmes, brancher Supabase Storage
(ou équivalent) dans `SellForm.tsx` — uploader côté client vers un bucket
avec URL signée générée par une route serveur, puis joindre les URLs au
payload. Aucune clé privée ne doit être exposée côté client.

---

## Déploiement Vercel

1. Pousser le dépôt sur GitHub et importer le projet dans Vercel
   (framework détecté : Next.js — aucun réglage à modifier).
2. Renseigner les variables d'environnement (`NEXT_PUBLIC_SITE_URL` +
   Resend) dans Project Settings → Environment Variables.
3. Déployer, puis associer le domaine définitif du client.
4. Après mise en ligne : vérifier `/sitemap.xml`, `/robots.txt` et déclarer
   le site dans Google Search Console + créer la fiche Google Business
   Profile (SEO local Marmagne/Bourgogne).

---

## Images fournies par le client

Originaux intouchés dans `assets/originals/`. Le pipeline
`npm run process-images` régénère `public/images/` : extraction de la photo
utile des captures d'écran (suppression interfaces Safari/Facebook et bandes
noires), correction douce (contraste, netteté, colorimétrie), floutage des
plaques d'immatriculation, exports JPEG + WebP + AVIF multi-tailles, image
Open Graph. Aucune retouche générative. Les photos datent de 2014 : le site
les présente exclusivement comme des archives, jamais comme le stock actuel.

## Points nécessitant une validation juridique / commerciale

- Mentions légales incomplètes (capital, RCS, TVA, directeur de publication,
  hébergeur) — champs affichés « À compléter avant mise en ligne ».
- Politique de confidentialité : à faire valider (durées de conservation,
  e-mail d'exercice des droits RGPD).
- Le wordmark/monogramme BCP est **provisoire** — pas un logo déposé.
- La 3D du hero est un modèle communautaire de BMW M3 E30 (CC Attribution,
  via Sketchfab) : l'attribution doit rester visible, et le site ne doit
  jamais laisser entendre un partenariat officiel avec BMW.
- Textes commerciaux volontairement sans promesse invérifiable (pas de
  garantie, expertise ou certification annoncées) — à ajuster uniquement sur
  éléments fournis par le client.
