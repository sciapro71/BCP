import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { E30_MODELS } from "@/config/sketchfab-models";

export const metadata: Metadata = {
  title: "Crédits & licences",
  description:
    "Crédits des ressources tierces utilisées sur le site Bourgogne Cars Prestige : modèle 3D, typographies et bibliothèques.",
  alternates: { canonical: "/credits" },
  robots: { index: false, follow: true },
};

const credits = [
  {
    category: "Modèle 3D",
    items: E30_MODELS.map((m, i) => ({
      title: `« ${m.title} » — BMW M3 E30 du hero${
        i === 0 ? " (modèle prioritaire)" : ` (modèle de secours n°${i})`
      }`,
      author: `${m.author} — via Sketchfab`,
      source: m.url,
      license: `${m.license} — ${m.licenseUrl}`,
      modifications:
        "Aucune : le modèle est affiché tel quel dans le lecteur officiel Sketchfab (attribution du lecteur conservée). Les modèles sont essayés dans l'ordre ; un seul est affiché à la fois, son crédit exact apparaît sous la scène 3D.",
    })),
  },
  {
    category: "Typographies",
    items: [
      {
        title: "Playfair Display",
        author: "Claus Eggers Sørensen",
        source: "https://fonts.google.com/specimen/Playfair+Display",
        license: "SIL Open Font License 1.1",
        modifications: "Aucune",
      },
      {
        title: "Manrope",
        author: "Mikhail Sharanda",
        source: "https://fonts.google.com/specimen/Manrope",
        license: "SIL Open Font License 1.1",
        modifications: "Aucune",
      },
    ],
  },
  {
    category: "Bibliothèques principales",
    items: [
      {
        title: "Next.js, React, Lucide, Zod, Tailwind CSS",
        author: "Communautés et éditeurs respectifs",
        source: "Voir package.json du projet",
        license: "MIT / licences open source respectives",
        modifications: "Aucune",
      },
      {
        title: "Sketchfab Viewer API (lecteur 3D du hero)",
        author: "Sketchfab (Epic Games)",
        source: "https://sketchfab.com/developers/viewer",
        license: "Conditions d'utilisation Sketchfab — attribution du lecteur conservée",
        modifications: "Aucune",
      },
    ],
  },
  {
    category: "Photographies",
    items: [
      {
        title: "Photographies d'archives (cour du garage, alignements de véhicules)",
        author: "Bourgogne Cars Prestige — fournies par le client",
        source: "Archives de l'entreprise (2014)",
        license: "Tous droits réservés © Bourgogne Cars Prestige",
        modifications:
          "Recadrage (suppression des interfaces de capture d'écran), légère correction de contraste et de netteté, floutage des plaques d'immatriculation, export WebP/AVIF.",
      },
    ],
  },
] as const;

export default function CreditsPage() {
  return (
    <div className="pt-[72px]">
      <Section>
        <header className="max-w-3xl">
          <p className="eyebrow">Crédits</p>
          <h1 className="font-display text-balance mt-4 text-4xl leading-tight md:text-6xl">
            Ressources &amp; licences
          </h1>
          <p className="mt-6 text-base leading-relaxed text-ivory-dim">
            Le site de Bourgogne Cars Prestige s&apos;appuie sur les ressources
            tierces suivantes, utilisées dans le respect de leurs licences.
          </p>
        </header>

        <div className="mt-14 space-y-14">
          {credits.map((group) => (
            <section key={group.category} aria-labelledby={`credits-${group.category}`}>
              <h2 id={`credits-${group.category}`} className="eyebrow">
                {group.category}
              </h2>
              <ul className="mt-6 space-y-8">
                {group.items.map((item) => (
                  <li key={item.title} className="border-l border-graphite-line pl-6">
                    <h3 className="font-display text-xl text-ivory">{item.title}</h3>
                    <dl className="mt-3 space-y-1.5 text-sm text-ivory-dim">
                      <div className="flex flex-wrap gap-2">
                        <dt className="font-semibold text-ivory-dim/70">Auteur :</dt>
                        <dd>{item.author}</dd>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <dt className="font-semibold text-ivory-dim/70">Source :</dt>
                        <dd className="break-all">
                          {item.source.startsWith("http") ? (
                            <a
                              href={item.source}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline decoration-graphite-line underline-offset-4 hover:text-champagne-bright"
                            >
                              {item.source}
                            </a>
                          ) : (
                            item.source
                          )}
                        </dd>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <dt className="font-semibold text-ivory-dim/70">Licence :</dt>
                        <dd>{item.license}</dd>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <dt className="font-semibold text-ivory-dim/70">Modifications :</dt>
                        <dd>{item.modifications}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Section>
    </div>
  );
}
