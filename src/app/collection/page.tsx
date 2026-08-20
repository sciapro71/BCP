import type { Metadata } from "next";
import Link from "next/link";
import { CollectionExplorer } from "@/components/vehicles/CollectionExplorer";
import { Section } from "@/components/ui/Section";
import { getAllVehicles, getMakes } from "@/lib/vehicles/queries";

export const metadata: Metadata = {
  title: "Collection — sportives, prestige & collection",
  description:
    "La collection Bourgogne Cars Prestige : automobiles sportives, de prestige et de collection sélectionnées par la maison, à Marmagne en Bourgogne.",
  alternates: { canonical: "/collection" },
};

export default function CollectionPage() {
  const vehicles = getAllVehicles();
  const makes = getMakes();
  const hasRealStock = vehicles.some((v) => !v.demo);

  return (
    <div className="pt-[72px]">
      <Section>
        <header className="max-w-3xl">
          <p className="eyebrow">La collection</p>
          <h1 className="font-display text-balance mt-4 text-4xl leading-tight md:text-6xl">
            Les automobiles de la maison
          </h1>
          <p className="mt-6 text-base leading-relaxed text-ivory-dim md:text-lg">
            Sportives, automobiles de prestige et de collection, choisies une à
            une et présentées avec leur histoire connue.
          </p>
          {!hasRealStock ? (
            <div className="mt-8 border-l-2 border-champagne bg-obsidian-soft px-6 py-5">
              <p className="text-sm leading-relaxed text-ivory-dim">
                <span className="font-semibold text-ivory">
                  L&apos;inventaire est en cours de constitution.
                </span>{" "}
                Les fiches ci-dessous sont des démonstrations de l&apos;expérience
                de présentation — elles ne constituent pas le stock actuel. Une
                automobile précise en tête&nbsp;?{" "}
                <Link
                  href="/recherche-personnalisee"
                  className="text-champagne-bright underline underline-offset-4"
                >
                  Confiez-nous votre recherche
                </Link>
                .
              </p>
            </div>
          ) : null}
        </header>

        <div className="mt-12">
          <CollectionExplorer vehicles={vehicles} makes={makes} />
        </div>
      </Section>
    </div>
  );
}
