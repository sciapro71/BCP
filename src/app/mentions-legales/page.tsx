import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { company, formattedAddress } from "@/config/site";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales du site Bourgogne Cars Prestige.",
  alternates: { canonical: "/mentions-legales" },
  robots: { index: false, follow: true },
};

/**
 * ⚠️ Les champs affichés « à compléter » correspondent aux TODO de
 * src/config/site.ts : ils nécessitent une validation juridique du client
 * avant mise en production (capital social, RCS, TVA, directeur de la
 * publication, hébergeur).
 */
export default function MentionsLegalesPage() {
  const legal = [
    ["Raison sociale", company.legalName],
    ["Forme juridique", company.legalForm],
    ["SIREN", company.siren],
    ["Siège social", formattedAddress],
    ["Date de création", "2 janvier 2014"],
    ["Activité", company.activity],
    ["Capital social", company.legal.shareCapital ?? "À compléter avant mise en ligne"],
    ["RCS", company.legal.rcsCity ?? "À compléter avant mise en ligne"],
    ["N° TVA intracommunautaire", company.legal.vatNumber ?? "À compléter avant mise en ligne"],
    [
      "Directeur de la publication",
      company.legal.publicationDirector ?? "À compléter avant mise en ligne",
    ],
    ["Hébergeur", company.legal.host ?? "À compléter avant mise en ligne (ex. Vercel Inc., 340 S Lemon Ave #4133, Walnut, CA 91789, États-Unis)"],
  ] as const;

  return (
    <div className="pt-[72px]">
      <Section>
        <header className="max-w-3xl">
          <p className="eyebrow">Informations légales</p>
          <h1 className="font-display mt-4 text-4xl leading-tight md:text-6xl">
            Mentions légales
          </h1>
        </header>

        <dl className="mt-12 max-w-3xl divide-y divide-graphite-line border-y border-graphite-line">
          {legal.map(([label, value]) => (
            <div key={label} className="grid gap-1 py-4 md:grid-cols-[240px_1fr] md:gap-6">
              <dt className="text-xs font-semibold tracking-[0.18em] text-ivory-dim uppercase">
                {label}
              </dt>
              <dd className="text-sm leading-relaxed text-ivory">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-12 max-w-3xl space-y-6 text-sm leading-relaxed text-ivory-dim">
          <section aria-labelledby="ml-propriete">
            <h2 id="ml-propriete" className="font-display text-xl text-ivory">
              Propriété intellectuelle
            </h2>
            <p className="mt-3">
              L&apos;ensemble des contenus de ce site (textes, photographies
              d&apos;archives, identité visuelle) est la propriété de{" "}
              {company.legalName}, sauf mention contraire. Les ressources
              tierces (modèle 3D, typographies, bibliothèques) sont utilisées
              conformément à leurs licences respectives — voir la page{" "}
              <a href="/credits" className="underline underline-offset-4 hover:text-champagne-bright">
                Crédits
              </a>
              .
            </p>
          </section>
          <section aria-labelledby="ml-donnees">
            <h2 id="ml-donnees" className="font-display text-xl text-ivory">
              Données personnelles
            </h2>
            <p className="mt-3">
              Les données transmises via les formulaires du site sont
              exclusivement destinées à {company.legalName} pour le traitement
              des demandes. Voir la{" "}
              <a href="/confidentialite" className="underline underline-offset-4 hover:text-champagne-bright">
                politique de confidentialité
              </a>
              .
            </p>
          </section>
        </div>
      </Section>
    </div>
  );
}
