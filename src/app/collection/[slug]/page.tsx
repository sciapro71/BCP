import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarCheck, ChevronRight, MessageSquare } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { VehicleCard } from "@/components/vehicles/VehicleCard";
import { VehicleGallery } from "@/components/vehicles/VehicleGallery";
import { Rotation360 } from "@/components/vehicles/Rotation360";
import { ShareButton } from "@/components/vehicles/ShareButton";
import {
  getAllVehicles,
  getSimilarVehicles,
  getVehicleBySlug,
} from "@/lib/vehicles/queries";
import {
  bodyTypeLabels,
  fuelLabels,
  statusLabels,
  transmissionLabels,
} from "@/lib/vehicles/schema";
import { formatMileage, formatPower, formatPrice } from "@/lib/format";
import { site } from "@/config/site";

export function generateStaticParams() {
  return getAllVehicles().map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/collection/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = getVehicleBySlug(slug);
  if (!vehicle) return {};
  const name = `${vehicle.make} ${vehicle.model} (${vehicle.year})`;
  return {
    title: vehicle.demo ? `${name} — fiche de démonstration` : name,
    description: vehicle.description[0]?.slice(0, 155),
    alternates: { canonical: `/collection/${vehicle.slug}` },
  };
}

export default async function VehiclePage({
  params,
}: PageProps<"/collection/[slug]">) {
  const { slug } = await params;
  const vehicle = getVehicleBySlug(slug);
  if (!vehicle) notFound();

  const name = `${vehicle.make} ${vehicle.model}`;
  const similar = getSimilarVehicles(vehicle);

  const specs: Array<[string, string | null]> = [
    ["Année", String(vehicle.year)],
    ["Kilométrage", formatMileage(vehicle.mileageKm)],
    ["Énergie", fuelLabels[vehicle.fuel]],
    ["Puissance", formatPower(vehicle.powerHp)],
    ["Transmission", transmissionLabels[vehicle.transmission]],
    ["Carrosserie", bodyTypeLabels[vehicle.bodyType]],
    ["Teinte extérieure", vehicle.exteriorColor],
    ["Intérieur", vehicle.interiorColor ?? null],
    ["Propriétaires", vehicle.ownersCount ? String(vehicle.ownersCount) : null],
    ["Provenance", vehicle.provenance ?? null],
  ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: site.url },
      { "@type": "ListItem", position: 2, name: "Collection", item: `${site.url}/collection` },
      { "@type": "ListItem", position: 3, name, item: `${site.url}/collection/${vehicle.slug}` },
    ],
  };

  return (
    <div className="pt-[72px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Section>
        {/* Fil d'Ariane */}
        <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-1.5 text-xs tracking-[0.14em] text-ivory-dim uppercase">
          <Link href="/" className="hover:text-champagne-bright">Accueil</Link>
          <ChevronRight className="h-3 w-3" aria-hidden />
          <Link href="/collection" className="hover:text-champagne-bright">Collection</Link>
          <ChevronRight className="h-3 w-3" aria-hidden />
          <span aria-current="page" className="text-ivory">{name}</span>
        </nav>

        {vehicle.demo ? (
          <p className="mt-6 border-l-2 border-champagne bg-obsidian-soft px-5 py-4 text-sm text-ivory-dim">
            <span className="font-semibold text-ivory">Fiche de démonstration.</span>{" "}
            Ce contenu illustre la présentation qu&apos;adoptera chaque automobile
            de la collection — il ne s&apos;agit pas d&apos;un véhicule en vente.
          </p>
        ) : null}

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
          {/* ── Galerie ───────────────────────────────────────────────── */}
          <div>
            <VehicleGallery images={vehicle.gallery} vehicleName={name} />
            {vehicle.rotation360.length > 0 ? (
              <div className="mt-8">
                <h2 className="eyebrow">Vue à 360°</h2>
                <div className="mt-4">
                  <Rotation360 frames={vehicle.rotation360} vehicleName={name} />
                </div>
              </div>
            ) : null}
          </div>

          {/* ── Informations principales ──────────────────────────────── */}
          <div>
            <p className="eyebrow">
              {vehicle.demo ? "Exemple de fiche" : statusLabels[vehicle.status]}
            </p>
            <h1 className="font-display mt-3 text-3xl leading-tight md:text-5xl">
              {name}
            </h1>
            {vehicle.version ? (
              <p className="mt-2 text-sm tracking-[0.18em] text-ivory-dim uppercase">
                {vehicle.version}
              </p>
            ) : null}

            <p className="font-display mt-6 text-2xl text-champagne-bright">
              {vehicle.demo ? "Prix sur demande" : formatPrice(vehicle.priceEur)}
            </p>

            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-graphite-line pt-8">
              {specs
                .filter(([, value]) => value !== null)
                .map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-[0.65rem] font-semibold tracking-[0.2em] text-ivory-dim uppercase">
                      {label}
                    </dt>
                    <dd className="mt-1 text-sm text-ivory">{value}</dd>
                  </div>
                ))}
            </dl>

            <div className="mt-10 flex flex-col gap-3">
              <Link
                href={`/contact?motif=vehicule&vehicule=${encodeURIComponent(name)}`}
                className="btn btn-primary"
              >
                <MessageSquare className="h-4 w-4" aria-hidden />
                Demander des informations
              </Link>
              <Link
                href={`/contact?motif=rendez-vous&vehicule=${encodeURIComponent(name)}`}
                className="btn btn-bordeaux"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden />
                Prendre rendez-vous
              </Link>
              <ShareButton title={`${name} — Bourgogne Cars Prestige`} />
            </div>
          </div>
        </div>

        {/* ── Contenu éditorial ───────────────────────────────────────── */}
        <div className="mt-16 grid gap-12 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
          <div className="space-y-12">
            <section aria-labelledby="titre-histoire">
              <h2 id="titre-histoire" className="eyebrow">
                Présentation
              </h2>
              <div className="mt-5 space-y-4 text-base leading-relaxed text-ivory-dim">
                {vehicle.description.map((p) => (
                  <p key={p.slice(0, 40)}>{p}</p>
                ))}
              </div>
            </section>

            {vehicle.history.length > 0 ? (
              <section aria-labelledby="titre-historique">
                <h2 id="titre-historique" className="eyebrow">
                  Historique connu
                </h2>
                <ul className="mt-5 space-y-3">
                  {vehicle.history.map((h) => (
                    <li key={h} className="flex gap-3 text-sm leading-relaxed text-ivory-dim">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-champagne" aria-hidden />
                      {h}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          <div className="space-y-12">
            {vehicle.equipment.length > 0 ? (
              <section aria-labelledby="titre-equipements">
                <h2 id="titre-equipements" className="eyebrow">
                  Équipements
                </h2>
                <ul className="mt-5 grid gap-2.5">
                  {vehicle.equipment.map((e) => (
                    <li key={e} className="border-b border-graphite-line pb-2.5 text-sm text-ivory-dim">
                      {e}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {vehicle.documents.length > 0 ? (
              <section aria-labelledby="titre-documents">
                <h2 id="titre-documents" className="eyebrow">
                  Documents disponibles
                </h2>
                <ul className="mt-5 grid gap-2.5">
                  {vehicle.documents.map((d) => (
                    <li key={d} className="border-b border-graphite-line pb-2.5 text-sm text-ivory-dim">
                      {d}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        </div>

        {/* ── Véhicules similaires ────────────────────────────────────── */}
        {similar.length > 0 ? (
          <div className="mt-20">
            <h2 className="font-display text-2xl md:text-3xl">
              Autres automobiles de la maison
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {similar.map((v) => (
                <VehicleCard key={v.slug} vehicle={v} />
              ))}
            </div>
          </div>
        ) : null}
      </Section>
    </div>
  );
}
