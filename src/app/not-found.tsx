import Link from "next/link";
import { Section } from "@/components/ui/Section";
import { Monogram } from "@/components/ui/Wordmark";

export default function NotFound() {
  return (
    <div className="pt-[72px]">
      <Section className="flex min-h-[70svh] items-center">
        <div className="mx-auto max-w-xl text-center">
          <Monogram className="mx-auto h-14 w-14 opacity-60" />
          <p className="eyebrow mt-8">Erreur 404</p>
          <h1 className="font-display text-balance mt-4 text-4xl md:text-5xl">
            Cette page a quitté le showroom
          </h1>
          <p className="mt-5 text-base leading-relaxed text-ivory-dim">
            L&apos;adresse demandée n&apos;existe pas ou plus. La collection,
            elle, vous attend.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link href="/" className="btn btn-primary">
              Retour à l&apos;accueil
            </Link>
            <Link href="/collection" className="btn btn-outline">
              Voir la collection
            </Link>
          </div>
        </div>
      </Section>
    </div>
  );
}
