import { vehicles } from "@/data/vehicles";
import { showDemoVehicles } from "@/config/site";
import type { Vehicle } from "./schema";

/**
 * Couche d'accès à l'inventaire.
 *
 * Pour brancher un CMS (Sanity, Supabase…) : réimplémenter ces fonctions en
 * les rendant asynchrones (elles ne sont appelées que côté serveur ou au
 * build) et supprimer l'import de src/data/vehicles.ts. Le reste du site ne
 * dépend que de cette interface.
 */

export function getAllVehicles(): Vehicle[] {
  return showDemoVehicles ? vehicles : vehicles.filter((v) => !v.demo);
}

export function getVehicleBySlug(slug: string): Vehicle | undefined {
  return getAllVehicles().find((v) => v.slug === slug);
}

export function getFeaturedVehicles(): Vehicle[] {
  return getAllVehicles().filter((v) => v.featured);
}

export function getSimilarVehicles(vehicle: Vehicle, limit = 3): Vehicle[] {
  return getAllVehicles()
    .filter((v) => v.slug !== vehicle.slug)
    .sort((a, b) => {
      const score = (x: Vehicle) =>
        (x.bodyType === vehicle.bodyType ? 2 : 0) +
        (x.make === vehicle.make ? 2 : 0) +
        (Math.abs(x.year - vehicle.year) <= 8 ? 1 : 0);
      return score(b) - score(a);
    })
    .slice(0, limit);
}

/** Marques réellement présentes dans l'inventaire (pour les filtres). */
export function getMakes(): string[] {
  return [...new Set(getAllVehicles().map((v) => v.make))].sort();
}
