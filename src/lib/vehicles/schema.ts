import { z } from "zod";

/**
 * Schéma d'inventaire automobile de Bourgogne Cars Prestige.
 *
 * Couche de contenu volontairement découplée de l'affichage : les fiches
 * peuvent venir du fichier local src/data/vehicles.ts aujourd'hui, puis d'un
 * CMS (Sanity, Supabase…) demain — il suffit de réimplémenter les fonctions
 * de src/lib/vehicles/queries.ts en conservant ce schéma.
 */

export const vehicleStatusSchema = z.enum(["disponible", "reserve", "vendu"]);
export type VehicleStatus = z.infer<typeof vehicleStatusSchema>;

export const fuelSchema = z.enum([
  "essence",
  "diesel",
  "hybride",
  "electrique",
]);
export type Fuel = z.infer<typeof fuelSchema>;

export const transmissionSchema = z.enum(["manuelle", "automatique"]);
export type Transmission = z.infer<typeof transmissionSchema>;

export const bodyTypeSchema = z.enum([
  "coupe",
  "berline",
  "cabriolet",
  "break",
  "suv",
  "supercar",
  "collection",
]);
export type BodyType = z.infer<typeof bodyTypeSchema>;

export const vehicleImageSchema = z.object({
  src: z.string(),
  alt: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export const vehicleSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  make: z.string().min(1),
  model: z.string().min(1),
  version: z.string().optional(),
  year: z.number().int().min(1900).max(2100),
  mileageKm: z.number().int().nonnegative(),
  fuel: fuelSchema,
  powerHp: z.number().int().positive().optional(),
  transmission: transmissionSchema,
  bodyType: bodyTypeSchema,
  exteriorColor: z.string(),
  interiorColor: z.string().optional(),
  /** Prix en euros TTC. `null` = « Prix sur demande ». */
  priceEur: z.number().int().positive().nullable(),
  status: vehicleStatusSchema,
  /** Description éditoriale (paragraphes). */
  description: z.array(z.string()),
  equipment: z.array(z.string()).default([]),
  /** Historique connu : entretien, restaurations, provenance des factures… */
  history: z.array(z.string()).default([]),
  gallery: z.array(vehicleImageSchema).default([]),
  /**
   * Séquence 360° : entre 24 et 48 images du véhicule sur plateau tournant.
   * Le composant Rotation360 les consomme dans l'ordre.
   */
  rotation360: z.array(z.string()).max(48).default([]),
  videoUrl: z.string().url().optional(),
  ownersCount: z.number().int().positive().optional(),
  provenance: z.string().optional(),
  documents: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  /**
   * Fiches de DÉMONSTRATION : contenus fictifs destinés à présenter
   * l'expérience au client. Jamais présentées comme du stock réel —
   * l'interface les badge explicitement et `showDemoVehicles` permet de
   * les masquer d'un seul geste.
   */
  demo: z.boolean().default(false),
});

export type Vehicle = z.infer<typeof vehicleSchema>;
export type VehicleImage = z.infer<typeof vehicleImageSchema>;

export const fuelLabels: Record<Fuel, string> = {
  essence: "Essence",
  diesel: "Diesel",
  hybride: "Hybride",
  electrique: "Électrique",
};

export const transmissionLabels: Record<Transmission, string> = {
  manuelle: "Manuelle",
  automatique: "Automatique",
};

export const bodyTypeLabels: Record<BodyType, string> = {
  coupe: "Coupé",
  berline: "Berline",
  cabriolet: "Cabriolet",
  break: "Break",
  suv: "SUV",
  supercar: "Supercar",
  collection: "Collection",
};

export const statusLabels: Record<VehicleStatus, string> = {
  disponible: "Disponible",
  reserve: "Réservé",
  vendu: "Vendu",
};
