"use client";

import { useMemo, useState } from "react";
import { SearchX } from "lucide-react";
import type { Vehicle } from "@/lib/vehicles/schema";
import {
  bodyTypeLabels,
  fuelLabels,
  statusLabels,
  transmissionLabels,
  type BodyType,
  type Fuel,
  type Transmission,
  type VehicleStatus,
} from "@/lib/vehicles/schema";
import { VehicleCard } from "./VehicleCard";

type Filters = {
  q: string;
  make: string;
  bodyType: BodyType | "";
  fuel: Fuel | "";
  transmission: Transmission | "";
  yearMin: string;
  yearMax: string;
  budgetMax: string;
  status: VehicleStatus | "";
};

const emptyFilters: Filters = {
  q: "",
  make: "",
  bodyType: "",
  fuel: "",
  transmission: "",
  yearMin: "",
  yearMax: "",
  budgetMax: "",
  status: "",
};

export function CollectionExplorer({
  vehicles,
  makes,
}: {
  vehicles: Vehicle[];
  makes: string[];
}) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);

  const set = <K extends keyof Filters>(key: K, value: Filters[K]) =>
    setFilters((f) => ({ ...f, [key]: value }));

  const filtered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (
        q &&
        ![v.make, v.model, v.version ?? "", v.exteriorColor]
          .join(" ")
          .toLowerCase()
          .includes(q)
      )
        return false;
      if (filters.make && v.make !== filters.make) return false;
      if (filters.bodyType && v.bodyType !== filters.bodyType) return false;
      if (filters.fuel && v.fuel !== filters.fuel) return false;
      if (filters.transmission && v.transmission !== filters.transmission)
        return false;
      if (filters.yearMin && v.year < Number(filters.yearMin)) return false;
      if (filters.yearMax && v.year > Number(filters.yearMax)) return false;
      if (
        filters.budgetMax &&
        v.priceEur !== null &&
        v.priceEur > Number(filters.budgetMax)
      )
        return false;
      if (filters.status && v.status !== filters.status) return false;
      return true;
    });
  }, [vehicles, filters]);

  const hasActiveFilters = JSON.stringify(filters) !== JSON.stringify(emptyFilters);

  return (
    <div>
      {/* ── Filtres ──────────────────────────────────────────────────────── */}
      <form
        role="search"
        aria-label="Filtrer la collection"
        className="border border-graphite-line bg-obsidian-soft p-5 md:p-7"
        onSubmit={(e) => e.preventDefault()}
      >
        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-4">
          <div className="md:col-span-3 xl:col-span-4">
            <label htmlFor="filtre-q" className="field-label">
              Recherche
            </label>
            <input
              id="filtre-q"
              type="search"
              className="field-input"
              placeholder="Marque, modèle, version…"
              value={filters.q}
              onChange={(e) => set("q", e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="filtre-marque" className="field-label">
              Marque
            </label>
            <select
              id="filtre-marque"
              className="field-input"
              value={filters.make}
              onChange={(e) => set("make", e.target.value)}
            >
              <option value="">Toutes</option>
              {makes.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filtre-type" className="field-label">
              Type
            </label>
            <select
              id="filtre-type"
              className="field-input"
              value={filters.bodyType}
              onChange={(e) => set("bodyType", e.target.value as Filters["bodyType"])}
            >
              <option value="">Tous</option>
              {Object.entries(bodyTypeLabels).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filtre-energie" className="field-label">
              Énergie
            </label>
            <select
              id="filtre-energie"
              className="field-input"
              value={filters.fuel}
              onChange={(e) => set("fuel", e.target.value as Filters["fuel"])}
            >
              <option value="">Toutes</option>
              {Object.entries(fuelLabels).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filtre-transmission" className="field-label">
              Transmission
            </label>
            <select
              id="filtre-transmission"
              className="field-input"
              value={filters.transmission}
              onChange={(e) =>
                set("transmission", e.target.value as Filters["transmission"])
              }
            >
              <option value="">Toutes</option>
              {Object.entries(transmissionLabels).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filtre-annee-min" className="field-label">
              Année min.
            </label>
            <input
              id="filtre-annee-min"
              type="number"
              inputMode="numeric"
              min={1950}
              max={2026}
              className="field-input"
              placeholder="1990"
              value={filters.yearMin}
              onChange={(e) => set("yearMin", e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="filtre-annee-max" className="field-label">
              Année max.
            </label>
            <input
              id="filtre-annee-max"
              type="number"
              inputMode="numeric"
              min={1950}
              max={2026}
              className="field-input"
              placeholder="2024"
              value={filters.yearMax}
              onChange={(e) => set("yearMax", e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="filtre-budget" className="field-label">
              Budget max. (€)
            </label>
            <input
              id="filtre-budget"
              type="number"
              inputMode="numeric"
              min={0}
              step={5000}
              className="field-input"
              placeholder="80 000"
              value={filters.budgetMax}
              onChange={(e) => set("budgetMax", e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="filtre-statut" className="field-label">
              Disponibilité
            </label>
            <select
              id="filtre-statut"
              className="field-input"
              value={filters.status}
              onChange={(e) => set("status", e.target.value as Filters["status"])}
            >
              <option value="">Toutes</option>
              {Object.entries(statusLabels).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {hasActiveFilters ? (
          <button
            type="button"
            className="mt-5 text-xs font-semibold tracking-[0.16em] text-champagne uppercase underline-offset-4 hover:underline"
            onClick={() => setFilters(emptyFilters)}
          >
            Réinitialiser les filtres
          </button>
        ) : null}
      </form>

      {/* ── Résultats ───────────────────────────────────────────────────── */}
      <p className="mt-8 text-sm text-ivory-dim" role="status">
        {filtered.length === 0
          ? "Aucun véhicule ne correspond à ces critères."
          : `${filtered.length} ${filtered.length > 1 ? "fiches" : "fiche"} — dont ${
              filtered.filter((v) => v.demo).length
            } de démonstration.`}
      </p>

      {filtered.length > 0 ? (
        <div className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((v) => (
            <VehicleCard key={v.slug} vehicle={v} />
          ))}
        </div>
      ) : (
        <div className="mt-6 border border-graphite-line bg-obsidian-soft px-8 py-16 text-center">
          <SearchX className="mx-auto h-10 w-10 text-champagne/60" aria-hidden />
          <h2 className="font-display mt-6 text-2xl">Aucun résultat</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ivory-dim">
            Aucune automobile ne correspond à ces critères pour le moment.
            Confiez-nous votre recherche : la maison vous recontacte si une
            piste sérieuse se présente.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => setFilters(emptyFilters)}
              className="btn btn-outline"
            >
              Réinitialiser les filtres
            </button>
            <a href="/recherche-personnalisee" className="btn btn-primary">
              Recherche personnalisée
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
