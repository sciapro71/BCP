/** Formatage des données véhicule pour l'affichage. */

export function formatPrice(priceEur: number | null): string {
  if (priceEur === null) return "Prix sur demande";
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(priceEur);
}

export function formatMileage(km: number): string {
  return `${new Intl.NumberFormat("fr-FR").format(km)} km`;
}

export function formatPower(hp?: number): string | null {
  return hp ? `${hp} ch` : null;
}
