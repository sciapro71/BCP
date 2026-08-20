import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { SearchForm } from "@/components/forms/SearchForm";

export const metadata: Metadata = {
  title: "Recherche personnalisée",
  description:
    "Une automobile précise en tête ? Confiez votre recherche à Bourgogne Cars Prestige : modèle, époque, budget et configuration — la maison étudie votre demande.",
  alternates: { canonical: "/recherche-personnalisee" },
};

export default function RecherchePage() {
  return (
    <div className="pt-[72px]">
      <Section>
        <div className="grid gap-14 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <header>
            <p className="eyebrow">Recherche personnalisée</p>
            <h1 className="font-display text-balance mt-4 text-4xl leading-tight md:text-6xl">
              Une automobile précise en tête&nbsp;?
            </h1>
            <p className="mt-6 text-base leading-relaxed text-ivory-dim md:text-lg">
              Un modèle qui vous accompagne depuis longtemps, une configuration
              rare, une époque particulière : décrivez l&apos;automobile que
              vous recherchez.
            </p>
            <p className="mt-4 text-base leading-relaxed text-ivory-dim">
              La maison étudie votre demande et ne vous recontacte que si une
              piste sérieuse se présente — pas de démarchage, pas de fausse
              promesse.
            </p>
          </header>

          <div className="border border-graphite-line bg-obsidian-soft p-6 md:p-10">
            <SearchForm />
          </div>
        </div>
      </Section>
    </div>
  );
}
