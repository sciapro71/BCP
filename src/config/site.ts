/**
 * Configuration centrale de Bourgogne Cars Prestige.
 *
 * ⚠️ SOURCE UNIQUE DE VÉRITÉ pour toutes les informations d'entreprise.
 * Les champs marqués `null` + TODO n'ont PAS été fournis par le client :
 * ils ne doivent jamais être inventés. Tant qu'ils sont `null`, le site
 * affiche des emplacements neutres (« sur demande », « à venir »).
 */

export const company = {
  legalName: "BOURGOGNE CARS PRESTIGE",
  tradeName: "Bourgogne Cars Prestige",
  shortName: "BCP",
  legalForm: "SAS",
  siren: "799 284 658",
  founded: "2014-01-02",
  foundedYear: 2014,
  activity:
    "Commerce de voitures et de véhicules automobiles légers — automobiles sportives, de prestige et de collection.",
  address: {
    street: "50 rue des Perrelles",
    postalCode: "71710",
    city: "Marmagne",
    region: "Bourgogne",
    country: "France",
    countryCode: "FR",
  },

  // ── Informations NON fournies — TODO client ────────────────────────────────
  // TODO(client): numéro de téléphone officiel de l'entreprise.
  phone: null as string | null,
  // TODO(client): adresse e-mail de contact officielle.
  email: null as string | null,
  // TODO(client): horaires d'ouverture (ex. "Sur rendez-vous du lundi au samedi").
  openingHours: null as string | null,
  // TODO(client): URLs complètes et vérifiées des réseaux sociaux.
  socials: {
    facebook: null as string | null,
    instagram: null as string | null,
    linkedin: null as string | null,
  },
  // TODO(client/juridique): capital social, ville du RCS, n° TVA intracommunautaire,
  // identité du directeur de la publication, hébergeur définitif.
  legal: {
    shareCapital: null as string | null,
    rcsCity: null as string | null,
    vatNumber: null as string | null,
    publicationDirector: null as string | null,
    host: null as string | null,
  },
} as const;

export const site = {
  // TODO(client): domaine définitif (ex. https://www.bourgognecarsprestige.fr)
  // — surchargée par NEXT_PUBLIC_SITE_URL en production.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://bourgogne-cars-prestige.example",
  name: "Bourgogne Cars Prestige",
  titleTemplate: "%s — Bourgogne Cars Prestige",
  defaultTitle:
    "Bourgogne Cars Prestige — Automobiles sportives, prestige & collection en Bourgogne",
  description:
    "Maison automobile implantée à Marmagne, en Bourgogne, depuis 2014. Vente de véhicules automobiles avec un positionnement dédié aux sportives, aux automobiles de prestige et de collection.",
  locale: "fr_FR",
  ogImage: "/images/og-image.jpg",
} as const;

/** Adresse formatée sur une ligne. */
export const formattedAddress = `${company.address.street}, ${company.address.postalCode} ${company.address.city}, ${company.address.country}`;

/** Itinéraire Google Maps construit uniquement à partir de l'adresse vérifiée. */
export const googleMapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
  `${company.legalName}, ${formattedAddress}`,
)}`;

/**
 * Expérience 3D — le modèle du hero est remplaçable en changeant ce seul chemin
 * (placer le nouveau fichier .glb dans public/models/ et adapter les noms de
 * matériaux dans src/components/three/car-config.ts si nécessaire).
 */
export const heroModel = {
  path: "/models/hero-car.glb",
  /**
   * Modèle actuellement utilisé : « Car Concept » — modèle de DÉVELOPPEMENT
   * de remplacement en attendant un modèle définitif choisi par le client.
   * © 2024 Darmstadt Graphics Group GmbH — auteur Eric Chadwick.
   * Licence CC BY 4.0 (usage commercial autorisé avec attribution).
   * Voir THIRD_PARTY_ASSETS.md et /credits.
   */
  license: "CC BY 4.0",
  title: "Car Concept",
  author: "Eric Chadwick (Darmstadt Graphics Group GmbH)",
  sourceUrl:
    "https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept",
} as const;

/**
 * Affichage des fiches véhicules de démonstration dans la collection.
 * Mettre à `false` dès que le stock réel est saisi dans src/data/vehicles.ts.
 */
export const showDemoVehicles = true;
