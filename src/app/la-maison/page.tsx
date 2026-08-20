import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Section, GaugeDivider } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { company } from "@/config/site";

export const metadata: Metadata = {
  title: "La Maison — depuis 2014 à Marmagne, en Bourgogne",
  description:
    "Fondée en janvier 2014 à Marmagne (Saône-et-Loire), Bourgogne Cars Prestige se consacre au commerce d'automobiles, avec un attachement particulier aux sportives, au prestige et à la collection.",
  alternates: { canonical: "/la-maison" },
};

const milestones = [
  {
    year: "2014",
    title: "La fondation",
    text: "Bourgogne Cars Prestige est créée le 2 janvier 2014 à Marmagne, en Saône-et-Loire, sous la forme d'une SAS dédiée au commerce de voitures et de véhicules automobiles légers.",
  },
  {
    year: "Depuis",
    title: "Le goût des belles automobiles",
    text: "Dès ses débuts, la maison côtoie des automobiles de caractère : sportives italiennes, berlines de prestige, grands 4x4 — les archives photographiques de l'époque en témoignent.",
  },
  {
    year: "Aujourd'hui",
    title: "Sportives, prestige, collection",
    text: "La maison oriente sa sélection vers les automobiles sportives, de prestige et de collection : des voitures choisies pour ce qu'elles racontent autant que pour ce qu'elles procurent.",
  },
] as const;

export default function LaMaisonPage() {
  return (
    <div className="pt-[72px]">
      <Section>
        <header className="max-w-3xl">
          <p className="eyebrow">La Maison</p>
          <h1 className="font-display text-balance mt-4 text-4xl leading-tight md:text-6xl">
            Depuis 2014, en Bourgogne
          </h1>
          <p className="mt-6 text-base leading-relaxed text-ivory-dim md:text-lg">
            {company.legalName} est une maison automobile implantée à{" "}
            {company.address.city}, en {company.address.region}. Son métier :
            le commerce de voitures et de véhicules automobiles légers — son
            attachement : les automobiles qui ont une histoire.
          </p>
        </header>
      </Section>

      {/* ── Photographie d'archive pleine largeur ───────────────────────── */}
      <section className="relative">
        <figure>
          <div className="relative aspect-[4/3] w-full md:aspect-[21/9]">
            <Image
              src="/images/heritage-garage-2014-1125.jpg"
              alt="Berline de prestige bleue, coupé rouge, sportive jaune et grand 4x4 noir alignés devant le bâtiment du garage — photographie d'archive de septembre 2014"
              fill
              sizes="100vw"
              className="object-cover"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-obsidian/20" />
          </div>
          <figcaption className="mx-auto max-w-7xl px-5 py-4 text-xs tracking-[0.18em] text-ivory-dim uppercase md:px-8">
            Archive de la maison — septembre 2014
          </figcaption>
        </figure>
      </section>

      {/* ── Jalons ──────────────────────────────────────────────────────── */}
      <Section>
        <div className="grid gap-10 md:grid-cols-3">
          {milestones.map((m, i) => (
            <Reveal key={m.year} className="reveal-fade border-t border-graphite-line pt-6">
              <p className="font-display text-3xl text-champagne-bright" data-delay={String(i)}>
                {m.year}
              </p>
              <h2 className="mt-4 text-sm font-semibold tracking-[0.14em] text-ivory uppercase">
                {m.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ivory-dim">{m.text}</p>
            </Reveal>
          ))}
        </div>
      </Section>

      <GaugeDivider />

      {/* ── Archives ────────────────────────────────────────────────────── */}
      <Section id="archives">
        <div className="grid items-start gap-12 md:grid-cols-[1fr_1.2fr] md:gap-20">
          <Reveal>
            <p className="eyebrow reveal-fade">Les archives de la maison</p>
            <h2 className="font-display reveal-fade text-balance mt-4 text-3xl leading-tight md:text-5xl" data-delay="1">
              Une passion qui se photographie
            </h2>
            <div className="reveal-fade mt-6 space-y-4 text-base leading-relaxed text-ivory-dim" data-delay="2">
              <p>
                Les images d&apos;archives de la maison racontent son univers :
                sportives au premier plan, anciennes alignées en arrière-plan,
                et ce mélange d&apos;époques qui fait les belles cours de
                garage.
              </p>
              <p>
                Ces photographies témoignent du parcours de l&apos;entreprise —
                elles ne présentent pas le stock actuellement disponible.
              </p>
            </div>
            <div className="reveal-fade mt-8" data-delay="3">
              <Link href="/collection" className="btn btn-outline">
                Voir la collection actuelle
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-2 gap-4">
            <Reveal className="reveal-fade relative aspect-square overflow-hidden border border-graphite-line">
              <Image
                src="/images/archive-lineup-480.jpg"
                alt="Sportive noire au premier plan devant une rangée d'automobiles anciennes de couleurs vives — image d'archive de la maison"
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 hover:scale-[1.04]"
              />
            </Reveal>
            <Reveal className="reveal-fade relative aspect-square overflow-hidden border border-graphite-line">
              <Image
                src="/images/heritage-garage-2014-640.jpg"
                alt="Détail de la cour du garage en 2014 avec les automobiles alignées devant les vitrines"
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover object-left transition-transform duration-700 hover:scale-[1.04]"
              />
            </Reveal>
            <div className="col-span-2 flex aspect-[2/0.9] items-center justify-center border border-dashed border-graphite-line bg-obsidian-soft">
              <p className="max-w-xs px-6 text-center text-xs leading-relaxed tracking-[0.14em] text-ivory-dim/70 uppercase">
                La galerie s&apos;enrichira au fil des archives retrouvées
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* ── CTA ─────────────────────────────────────────────────────────── */}
      <Section>
        <div className="border border-graphite-line bg-obsidian-soft px-8 py-12 text-center md:py-16">
          <h2 className="font-display text-balance text-3xl md:text-4xl">
            Rencontrons-nous à {company.address.city}
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ivory-dim md:text-base">
            {company.address.street}, {company.address.postalCode}{" "}
            {company.address.city} — la maison vous reçoit sur rendez-vous.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/contact?motif=rendez-vous" className="btn btn-primary">
              Prendre rendez-vous
            </Link>
          </div>
        </div>
      </Section>
    </div>
  );
}
