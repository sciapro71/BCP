import type { Metadata } from "next";
import { FileSearch, Handshake, ShieldCheck } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { SellForm } from "@/components/forms/SellForm";

export const metadata: Metadata = {
  title: "Vendre ou confier un véhicule",
  description:
    "Proposez votre automobile sportive, de prestige ou de collection à Bourgogne Cars Prestige. Chaque demande est étudiée personnellement, avec discrétion.",
  alternates: { canonical: "/vendre" },
};

const reassurance = [
  {
    icon: FileSearch,
    title: "Étude personnalisée",
    text: "Chaque proposition est examinée individuellement, sur la base des éléments que vous transmettez.",
  },
  {
    icon: Handshake,
    title: "Échange direct",
    text: "Vous dialoguez directement avec la maison, sans intermédiaire ni plateforme.",
  },
  {
    icon: ShieldCheck,
    title: "Discrétion",
    text: "Vos informations restent confidentielles et ne sont transmises à aucun tiers.",
  },
] as const;

export default function VendrePage() {
  return (
    <div className="pt-[72px]">
      <Section>
        <div className="grid gap-14 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <header>
            <p className="eyebrow">Vendre un véhicule</p>
            <h1 className="font-display text-balance mt-4 text-4xl leading-tight md:text-6xl">
              Confiez votre automobile à la maison
            </h1>
            <p className="mt-6 text-base leading-relaxed text-ivory-dim md:text-lg">
              Sportive, automobile de prestige ou de collection : décrivez
              votre véhicule en trois étapes. La maison étudie chaque
              proposition et vous recontacte personnellement.
            </p>

            <ul className="mt-10 space-y-6">
              {reassurance.map((r) => (
                <li key={r.title} className="flex gap-4">
                  <r.icon className="mt-1 h-5 w-5 shrink-0 text-champagne" aria-hidden />
                  <div>
                    <h2 className="text-sm font-semibold tracking-[0.12em] text-ivory uppercase">
                      {r.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-ivory-dim">{r.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </header>

          <div className="border border-graphite-line bg-obsidian-soft p-6 md:p-10">
            <SellForm />
          </div>
        </div>
      </Section>
    </div>
  );
}
