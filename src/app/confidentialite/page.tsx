import type { Metadata } from "next";
import { Section } from "@/components/ui/Section";
import { company, formattedAddress } from "@/config/site";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description:
    "Politique de confidentialité du site Bourgogne Cars Prestige : données collectées, finalités et droits des visiteurs.",
  alternates: { canonical: "/confidentialite" },
  robots: { index: false, follow: true },
};

export default function ConfidentialitePage() {
  return (
    <div className="pt-[72px]">
      <Section>
        <header className="max-w-3xl">
          <p className="eyebrow">Vos données</p>
          <h1 className="font-display mt-4 text-4xl leading-tight md:text-6xl">
            Politique de confidentialité
          </h1>
        </header>

        <div className="mt-12 max-w-3xl space-y-10 text-sm leading-relaxed text-ivory-dim">
          <section aria-labelledby="pc-resp">
            <h2 id="pc-resp" className="font-display text-xl text-ivory">
              Responsable du traitement
            </h2>
            <p className="mt-3">
              {company.legalName} ({company.legalForm}, SIREN {company.siren}),
              dont le siège est situé {formattedAddress}.
            </p>
          </section>

          <section aria-labelledby="pc-donnees">
            <h2 id="pc-donnees" className="font-display text-xl text-ivory">
              Données collectées
            </h2>
            <p className="mt-3">
              Les formulaires du site (contact, vente d&apos;un véhicule,
              recherche personnalisée) collectent uniquement les informations
              que vous saisissez : identité, coordonnées, informations sur le
              véhicule concerné et contenu de votre message. Aucune donnée
              n&apos;est collectée à votre insu ; le site n&apos;utilise pas de
              cookies publicitaires ni d&apos;outil de suivi tiers.
            </p>
          </section>

          <section aria-labelledby="pc-finalites">
            <h2 id="pc-finalites" className="font-display text-xl text-ivory">
              Finalités et destinataires
            </h2>
            <p className="mt-3">
              Ces données servent exclusivement à traiter votre demande et à
              vous recontacter. Elles sont destinées à {company.legalName} et
              ne sont ni cédées ni transmises à des tiers à des fins
              commerciales. L&apos;acheminement technique des messages peut
              faire intervenir un prestataire d&apos;envoi d&apos;e-mails
              agissant comme sous-traitant.
            </p>
          </section>

          <section aria-labelledby="pc-duree">
            <h2 id="pc-duree" className="font-display text-xl text-ivory">
              Durée de conservation
            </h2>
            <p className="mt-3">
              Les demandes sont conservées le temps de leur traitement et au
              maximum trois ans après le dernier contact, sauf obligation
              légale contraire.
            </p>
          </section>

          <section aria-labelledby="pc-droits">
            <h2 id="pc-droits" className="font-display text-xl text-ivory">
              Vos droits
            </h2>
            <p className="mt-3">
              Conformément au RGPD et à la loi Informatique et Libertés, vous
              disposez d&apos;un droit d&apos;accès, de rectification,
              d&apos;effacement, de limitation et d&apos;opposition sur vos
              données. Pour l&apos;exercer, adressez votre demande à{" "}
              {company.legalName}, {formattedAddress}
              {company.email ? `, ou par e-mail à ${company.email}` : ""}.
              {/* TODO(client) : ajouter l'adresse e-mail de contact RGPD
                  dès qu'elle sera communiquée (src/config/site.ts). */}{" "}
              Vous pouvez également introduire une réclamation auprès de la
              CNIL (cnil.fr).
            </p>
          </section>
        </div>
      </Section>
    </div>
  );
}
