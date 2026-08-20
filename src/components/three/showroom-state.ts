import { DEFAULT_PAINT, type PaintKey } from "./car-config";

/**
 * État partagé entre le DOM (scroll GSAP, sélecteur de teinte, pointeur) et
 * la scène R3F (lue à chaque frame via des refs mutables — aucune re-render
 * React par frame).
 */
export type ShowroomState = {
  /** Progression 0→1 de la séquence narrative pilotée par le scroll. */
  scroll: { value: number };
  /** Progression 0→1 de la cinématique d'introduction (temps, pas scroll). */
  intro: { value: number };
  /**
   * Horodatage (performance.now) du démarrage de l'intro — la progression
   * est calculée en temps réel dans la boucle de rendu, ce qui la rend
   * insensible aux chutes de framerate.
   */
  introStart: { value: number | null };
  /** Pointeur normalisé (-1..1) pour la parallaxe caméra. */
  pointer: { x: number; y: number };
  /** Rotation manuelle du véhicule (drag / doigt), amortie chaque frame. */
  manualYaw: { target: number; current: number };
  paint: { key: PaintKey };
  reducedMotion: boolean;
  isCoarsePointer: boolean;
};

export function createShowroomState(): ShowroomState {
  return {
    scroll: { value: 0 },
    intro: { value: 0 },
    introStart: { value: null },
    pointer: { x: 0, y: 0 },
    manualYaw: { target: 0, current: 0 },
    paint: { key: DEFAULT_PAINT },
    reducedMotion: false,
    isCoarsePointer: false,
  };
}
