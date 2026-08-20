import { vehicleSchema, type Vehicle } from "@/lib/vehicles/schema";

/**
 * ══════════════════════════════════════════════════════════════════════════
 *  INVENTAIRE — Bourgogne Cars Prestige
 * ══════════════════════════════════════════════════════════════════════════
 *
 *  AUCUNE donnée de stock réelle n'a été fournie à ce jour.
 *
 *  Les fiches ci-dessous sont des FICHES DE DÉMONSTRATION (`demo: true`) :
 *  elles existent uniquement pour présenter l'expérience « fiche véhicule »
 *  au client. L'interface les affiche avec un badge « Démonstration » et ne
 *  les présente jamais comme disponibles à la vente.
 *
 *  ── Ajouter un véhicule réel ──────────────────────────────────────────────
 *  1. Dupliquer une entrée ci-dessous, renseigner les champs réels et mettre
 *     `demo: false` (et un `status` réel : "disponible" | "reserve" | "vendu").
 *  2. Déposer les photos dans public/images/vehicules/<slug>/ et lister
 *     chaque image dans `gallery` (src, alt, width, height).
 *  3. (Optionnel) Déposer 24 à 48 vues à 360° dans
 *     public/images/vehicules/<slug>/360/ et les lister dans `rotation360`.
 *  4. Une fois le premier véhicule réel saisi, passer `showDemoVehicles`
 *     à false dans src/config/site.ts.
 *
 *  Chaque entrée est validée par le schéma zod au chargement (erreur de build
 *  explicite en cas de champ manquant ou mal typé).
 * ══════════════════════════════════════════════════════════════════════════
 */

const rawVehicles: Vehicle[] = [
  {
    // ─── FICHE DE DÉMONSTRATION — contenus fictifs ───
    slug: "demo-coupe-sportif-2007",
    make: "Marque",
    model: "Coupé sportif",
    version: "Exemple de version",
    year: 2007,
    mileageKm: 78500,
    fuel: "essence",
    powerHp: 325,
    transmission: "manuelle",
    bodyType: "coupe",
    exteriorColor: "Gris argent métallisé",
    interiorColor: "Cuir noir",
    priceEur: null,
    status: "vendu",
    description: [
      "Fiche de démonstration : ce contenu illustre la présentation éditoriale qu'adoptera chaque automobile de la collection — un texte de présentation soigné, l'historique connu du véhicule et ses spécificités.",
      "Chaque fiche réelle détaillera la configuration d'origine, l'entretien documenté et les éléments remarquables constatés lors de la préparation du véhicule.",
    ],
    equipment: [
      "Exemple d'équipement 1",
      "Exemple d'équipement 2",
      "Exemple d'équipement 3",
      "Exemple d'équipement 4",
    ],
    history: [
      "Exemple : carnet d'entretien suivi",
      "Exemple : distribution remplacée",
    ],
    gallery: [],
    rotation360: [],
    ownersCount: 2,
    provenance: "France",
    documents: ["Exemple : carnet d'entretien", "Exemple : factures"],
    featured: true,
    demo: true,
  },
  {
    // ─── FICHE DE DÉMONSTRATION — contenus fictifs ───
    slug: "demo-berline-prestige-2006",
    make: "Marque",
    model: "Berline de prestige",
    version: "Exemple de version",
    year: 2006,
    mileageKm: 112000,
    fuel: "essence",
    powerHp: 340,
    transmission: "automatique",
    bodyType: "berline",
    exteriorColor: "Bleu nuit métallisé",
    interiorColor: "Cuir beige",
    priceEur: null,
    status: "vendu",
    description: [
      "Fiche de démonstration : les berlines de prestige présentées par la maison bénéficieront de ce même format — présentation générale, configuration et équipements notables.",
    ],
    equipment: ["Exemple d'équipement 1", "Exemple d'équipement 2"],
    history: ["Exemple : historique renseigné à la saisie du véhicule"],
    gallery: [],
    rotation360: [],
    ownersCount: 3,
    provenance: "Europe",
    documents: [],
    featured: false,
    demo: true,
  },
  {
    // ─── FICHE DE DÉMONSTRATION — contenus fictifs ───
    slug: "demo-collection-1972",
    make: "Marque",
    model: "Automobile de collection",
    version: "Exemple de version",
    year: 1972,
    mileageKm: 64000,
    fuel: "essence",
    powerHp: 150,
    transmission: "manuelle",
    bodyType: "collection",
    exteriorColor: "Vert anglais",
    interiorColor: "Cuir cognac",
    priceEur: null,
    status: "vendu",
    description: [
      "Fiche de démonstration : pour les automobiles de collection, la fiche mettra l'accent sur l'histoire du modèle, la cohérence des numéros et la qualité de la restauration éventuelle.",
    ],
    equipment: [],
    history: ["Exemple : restauration documentée", "Exemple : provenance suivie"],
    gallery: [],
    rotation360: [],
    ownersCount: 4,
    provenance: "France",
    documents: ["Exemple : dossier de restauration"],
    featured: false,
    demo: true,
  },
];

/** Inventaire validé par le schéma zod (échoue explicitement au build sinon). */
export const vehicles: Vehicle[] = rawVehicles.map((v) => vehicleSchema.parse(v));
