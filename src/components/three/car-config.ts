/**
 * Configuration de l'expérience 3D showroom.
 *
 * Pour remplacer le modèle : déposer le nouveau .glb dans public/models/,
 * mettre à jour `heroModel.path` dans src/config/site.ts, puis adapter ici
 * les noms de matériaux/nœuds (obtenus via `node scripts/inspect-glb.mjs`)
 * et, si besoin, les poses caméra.
 *
 * Modèle actuel : « Car Concept » (Khronos glTF Sample Assets).
 * Inspection réalisée le 2026-08-20 — voir THIRD_PARTY_ASSETS.md :
 *  - matériaux de carrosserie : "Paint 1 Carmine" (teinte principale,
 *    clearcoat) et "Paint 2 Carmine" (panneaux techniques sombres) ;
 *  - portes, capot, coffre, roues et rétroviseurs réellement séparés,
 *    chacun avec son pivot propre (BodyHood, BodyDoorLColor1…) ;
 *  - verre en KHR_materials_transmission, freins/jantes dédiés.
 */

export const PAINT_MATERIALS = ["Paint 1 Carmine"] as const;

/** Nœud du capot (pivot vérifié visuellement — s'ouvre autour de l'axe X). */
export const HOOD_NODE = "BodyHood";

/**
 * Teintes de carrosserie proposées au visiteur. Seule la carrosserie change :
 * vitres, pneus, chromes et intérieur restent d'origine.
 */
export const PAINT_COLORS = [
  { key: "argent", label: "Argent", hex: "#b9bcc0", metalness: 1, roughness: 0.32 },
  { key: "noir", label: "Noir profond", hex: "#0a0a0c", metalness: 1, roughness: 0.26 },
  { key: "vert", label: "Vert anglais", hex: "#173325", metalness: 1, roughness: 0.3 },
  { key: "bordeaux", label: "Bordeaux", hex: "#5a1218", metalness: 1, roughness: 0.28 },
  { key: "champagne", label: "Champagne", hex: "#9c8256", metalness: 1, roughness: 0.34 },
] as const;

export type PaintKey = (typeof PAINT_COLORS)[number]["key"];
export const DEFAULT_PAINT: PaintKey = "argent";

export type CameraPose = {
  position: [number, number, number];
  target: [number, number, number];
};

/**
 * Poses caméra composées comme des plans publicitaires.
 * Repère monde après chargement glTF : Y vertical, avant du véhicule vers +Z.
 */
export const POSES = {
  /** Très gros plan d'ouverture : optique avant. */
  introClose: { position: [1.35, 0.8, 3.4], target: [0.5, 0.62, 2.2] },
  /** Trois-quarts avant « affiche » — pose de repos du hero. */
  hero: { position: [3.35, 1.3, 4.35], target: [0, 0.5, 0.1] },
  /** Profil — chapitre Design. */
  design: { position: [4.9, 0.85, 0.2], target: [0, 0.58, 0] },
  /** Face avant basse, capot — chapitre Mécanique. */
  mecanique: { position: [0.35, 1.6, 5.6], target: [0, 0.75, 0.9] },
  /** Trois-quarts arrière chaud — chapitre Héritage. */
  heritage: { position: [-3.4, 1.5, -3.5], target: [0, 0.55, -0.2] },
  /** Points de passage : la caméra contourne le véhicule, jamais à travers. */
  sweepLeft: { position: [-4.9, 1.5, 2.2], target: [0, 0.6, -0.3] },
  sweepRear: { position: [1.2, 1.5, -5.6], target: [0, 0.55, 0] },
  /** Retour à la composition parfaite + CTA. */
  final: { position: [3.35, 1.25, 4.35], target: [0, 0.5, 0.1] },
} satisfies Record<string, CameraPose>;

/**
 * Chronologie du scroll (progress 0 → 1 sur la hauteur de la séquence).
 * Chaque segment interpole entre deux poses avec un lissage doux.
 */
export const SCROLL_SEQUENCE: Array<{
  from: keyof typeof POSES;
  to: keyof typeof POSES;
  start: number;
  end: number;
}> = [
  { from: "hero", to: "design", start: 0.02, end: 0.26 },
  { from: "design", to: "mecanique", start: 0.34, end: 0.56 },
  { from: "mecanique", to: "sweepLeft", start: 0.62, end: 0.74 },
  { from: "sweepLeft", to: "heritage", start: 0.74, end: 0.84 },
  { from: "heritage", to: "sweepRear", start: 0.87, end: 0.93 },
  { from: "sweepRear", to: "final", start: 0.93, end: 1 },
];

/** Ouverture du capot pendant le chapitre Mécanique (radians, autour de X). */
export const HOOD_SEQUENCE = { start: 0.4, peak: 0.55, end: 0.66, angle: -0.5 };

/** Limites de la rotation manuelle du véhicule (drag / doigt). */
export const MANUAL_YAW_LIMIT = 0.42;
