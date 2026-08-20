import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Vehicle } from "@/lib/vehicles/schema";
import {
  fuelLabels,
  statusLabels,
  transmissionLabels,
} from "@/lib/vehicles/schema";
import { formatMileage, formatPrice, formatPower } from "@/lib/format";
import { Monogram } from "@/components/ui/Wordmark";

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const cover = vehicle.gallery[0];
  const specs = [
    String(vehicle.year),
    formatMileage(vehicle.mileageKm),
    fuelLabels[vehicle.fuel],
    transmissionLabels[vehicle.transmission],
    formatPower(vehicle.powerHp),
  ].filter(Boolean);

  return (
    <article className="vehicle-card group">
      <Link
        href={`/collection/${vehicle.slug}`}
        className="block focus:outline-none"
        aria-label={`${vehicle.make} ${vehicle.model} (${vehicle.year}) — voir la fiche`}
      >
        <div className="relative aspect-[4/3] overflow-hidden bg-graphite">
          {cover ? (
            <Image
              src={cover.src}
              alt={cover.alt}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-b from-graphite to-obsidian-soft">
              <div className="text-center">
                <Monogram className="mx-auto h-12 w-12 opacity-50" />
                <p className="mt-3 text-[0.65rem] tracking-[0.25em] text-ivory-dim/70 uppercase">
                  Photographies à venir
                </p>
              </div>
            </div>
          )}

          <div className="absolute top-3 left-3 flex gap-2">
            {vehicle.demo ? (
              <span className="bg-obsidian/85 px-2.5 py-1 text-[0.6rem] font-semibold tracking-[0.18em] text-champagne-bright uppercase backdrop-blur-sm">
                Fiche de démonstration
              </span>
            ) : (
              <span
                className={`px-2.5 py-1 text-[0.6rem] font-semibold tracking-[0.18em] uppercase backdrop-blur-sm ${
                  vehicle.status === "disponible"
                    ? "bg-obsidian/85 text-ivory"
                    : vehicle.status === "reserve"
                      ? "bg-champagne/90 text-obsidian"
                      : "bg-bordeaux/90 text-ivory"
                }`}
              >
                {statusLabels[vehicle.status]}
              </span>
            )}
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-display text-xl text-ivory">
                {vehicle.make} {vehicle.model}
              </h3>
              {vehicle.version ? (
                <p className="mt-0.5 text-xs tracking-[0.14em] text-ivory-dim uppercase">
                  {vehicle.version}
                </p>
              ) : null}
            </div>
            <ArrowUpRight
              className="mt-1 h-4 w-4 shrink-0 text-champagne opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              aria-hidden
            />
          </div>

          <p className="mt-3 text-sm text-ivory-dim">{specs.join(" · ")}</p>

          {/* Révélation d'informations au survol (toujours visibles au tactile) */}
          <div className="card-details mt-3 space-y-1 text-xs text-ivory-dim/90">
            <p>
              {vehicle.exteriorColor}
              {vehicle.interiorColor ? ` · intérieur ${vehicle.interiorColor.toLowerCase()}` : ""}
            </p>
            {vehicle.provenance ? <p>Provenance : {vehicle.provenance}</p> : null}
          </div>

          <p className="mt-4 border-t border-graphite-line pt-4 text-sm font-semibold tracking-wide text-champagne-bright">
            {vehicle.demo ? "Exemple de présentation" : formatPrice(vehicle.priceEur)}
          </p>
        </div>
      </Link>
    </article>
  );
}
