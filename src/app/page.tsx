import Image from "next/image";
import Link from "next/link";
import { ArrowRight, KeySquare, Search } from "lucide-react";
import { Hero } from "@/components/hero/Hero";
import { GaugeDivider, Section, SectionHeading } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { VehicleCard } from "@/components/vehicles/VehicleCard";
import { getAllVehicles } from "@/lib/vehicles/queries";
import { company } from "@/config/site";

export default function HomePage() {
  const vehicles = getAllVehicles().slice(0, 3);

  return (
    <>
      <Hero />

      {/* ── La démarche de la maison ────────────────────────────────────── */}
      <Section className="!pt-20 md:!pt-24">
        <div className="grid gap-10 md:grid-cols-3">
          {[
            {
              eyebrow: "01 · Design",
              title: "Une silhouette avant tout",
              text: "Une belle automobile se lit de profil : proportions, ligne de caisse, tension des surfaces. C'est ce regard que la maison porte sur chaque voiture qu'elle choisit.",
            },
            {
              eyebrow: "02 · Mécanique",
              title: "Ce qui se cache sous le capot",
              text: "Une mécanique saine et documentée vaut mieux qu'un long discours. Chaque véhicule est présenté avec son historique connu, sans promesse superflue.",
            },
            {
              eyebrow: "03 · Héritage",
              title: "Des automobiles qui racontent",
              text: "Sportives, prestige, collection : la maison s'intéresse aux automobiles qui ont quelque chose à transmettre — une époque, un savoir-faire, une émotion.",
            },
          ].map((c) => (
            <Reveal key={c.eyebrow} className="reveal-fade">
              <div className="h-full border-l border-champagne/40 pl-5 md:pl-6">
                <p className="eyebrow">{c.eyebrow}</p>
                <h2 className="font-display mt-3 text-2xl text-ivory">{c.title}</h2>
                <p className="mt-4 text-sm leading-relaxed text-ivory-dim md:text-base">
                  {c.text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      <GaugeDivider />

      {/* ── Introduction éditoriale ─────────────────────────────────────── */}
      <Section className="!pt-24 md:!pt-32">
        <div className="grid gap-10 md:grid-cols-[1fr_1.2fr] md:gap-20">
          <Reveal>
            <p className="eyebrow reveal-fade">La maison</p>
            <h2 className="font-display reveal-fade text-balance mt-4 text-3xl leading-tight md:text-5xl" data-delay="1">
              Une certaine idée de l&apos;automobile,
              <span className="text-champagne-bright"> en Bourgogne</span>
            </h2>
          </Reveal>
          <Reveal className="space-y-5 text-base leading-relaxed text-ivory-dim md:text-lg">
            <p className="reveal-fade">
              Fondée en janvier 2014 à Marmagne, en Saône-et-Loire,{" "}
              {company.legalName} évolue dans le commerce de voitures et de
              véhicules automobiles légers.
            </p>
            <p className="reveal-fade" data-delay="1">
              La maison oriente aujourd&apos;hui sa sélection vers les
              automobiles sportives, de prestige et de collection : des
              voitures choisies une à une, présentées avec leur histoire connue
              et rien de plus.
            </p>
            <p className="reveal-fade" data-delay="2">
              Chaque demande — achat, vente ou recherche — est étudiée
              personnellement, sur rendez-vous.
            </p>
          </Reveal>
        </div>
      </Section>

      <GaugeDivider />

      {/* ── Aperçu de la collection ─────────────────────────────────────── */}
      <Section>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="La collection"
            title="Les automobiles de la maison"
            intro="L'inventaire est en cours de constitution : les fiches ci-dessous illustrent l'expérience de présentation qui accueillera chaque véhicule."
          />
          <Link href="/collection" className="btn btn-outline">
            Toute la collection
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {vehicles.map((v) => (
            <Reveal key={v.slug} className="reveal-fade">
              <VehicleCard vehicle={v} />
            </Reveal>
          ))}
        </div>
      </Section>

      {/* ── Section éditoriale pleine largeur : Depuis 2014 ─────────────── */}
      <section className="relative overflow-hidden">
        <div className="relative aspect-[4/3] w-full md:aspect-[21/9]">
          <Image
            src="/images/heritage-garage-2014-1125.jpg"
            alt="Quatre automobiles — une berline de prestige bleue, un coupé rouge, une sportive jaune et un grand 4x4 noir — alignées devant le bâtiment du garage, photographie d'archive de 2014"
            fill
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/35 to-obsidian/15" />
          <div className="absolute inset-x-0 bottom-0 px-5 pb-10 md:px-8 md:pb-16">
            <div className="mx-auto max-w-7xl">
              <Reveal>
                <p className="eyebrow reveal-fade">Depuis 2014</p>
                <h2 className="font-display reveal-fade mt-3 max-w-xl text-3xl leading-tight md:text-5xl" data-delay="1">
                  Une histoire de belles automobiles
                </h2>
                <p className="reveal-fade mt-4 max-w-xl text-sm leading-relaxed text-ivory/85 md:text-base" data-delay="2">
                  Photographie d&apos;archive, septembre 2014 — les débuts de la
                  maison. Sportives italiennes, berlines de prestige et grands
                  4x4 s&apos;y croisaient déjà.
                </p>
                <div className="reveal-fade mt-7" data-delay="3">
                  <Link href="/la-maison" className="btn btn-outline">
                    Découvrir la maison
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ── Vendre / Recherche — conversion ─────────────────────────────── */}
      <Section>
        <div className="grid gap-6 md:grid-cols-2">
          <Reveal className="reveal-fade border border-graphite-line bg-obsidian-soft p-8 md:p-12">
            <KeySquare className="h-8 w-8 text-champagne" aria-hidden />
            <h2 className="font-display mt-6 text-2xl md:text-3xl">
              Vendre ou confier un véhicule
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ivory-dim md:text-base">
              Vous possédez une automobile sportive, de prestige ou de
              collection ? Présentez-la à la maison : chaque proposition est
              étudiée avec attention et discrétion.
            </p>
            <Link href="/vendre" className="btn btn-primary mt-8">
              Proposer mon véhicule
            </Link>
          </Reveal>

          <Reveal className="reveal-fade border border-graphite-line bg-obsidian-soft p-8 md:p-12" >
            <Search className="h-8 w-8 text-champagne" aria-hidden />
            <h2 className="font-display mt-6 text-2xl md:text-3xl">
              Une automobile précise en tête&nbsp;?
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ivory-dim md:text-base">
              Modèle, époque, configuration : décrivez l&apos;automobile que
              vous cherchez. La maison étudie votre demande et vous recontacte
              si une piste sérieuse se présente.
            </p>
            <Link href="/recherche-personnalisee" className="btn btn-outline mt-8">
              Lancer une recherche
            </Link>
          </Reveal>
        </div>
      </Section>

      <GaugeDivider />

      {/* ── CTA rendez-vous ─────────────────────────────────────────────── */}
      <Section>
        <div className="mx-auto max-w-2xl text-center">
          <Reveal>
            <p className="eyebrow reveal-fade">Sur rendez-vous</p>
            <h2 className="font-display reveal-fade text-balance mt-4 text-3xl md:text-5xl" data-delay="1">
              Rencontrons-nous à Marmagne
            </h2>
            <p className="reveal-fade mt-5 text-base leading-relaxed text-ivory-dim" data-delay="2">
              {company.address.street}, {company.address.postalCode}{" "}
              {company.address.city} — au cœur de la Bourgogne.
            </p>
            <div className="reveal-fade mt-8 flex flex-wrap justify-center gap-4" data-delay="3">
              <Link href="/contact?motif=rendez-vous" className="btn btn-primary">
                Prendre rendez-vous
              </Link>
              <Link href="/contact" className="btn btn-outline">
                Nous écrire
              </Link>
            </div>
          </Reveal>
        </div>
      </Section>
    </>
  );
}
