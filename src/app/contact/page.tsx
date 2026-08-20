import type { Metadata } from "next";
import { Clock, Mail, MapPin, Navigation, Phone } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { ContactForm } from "@/components/forms/ContactForm";
import { company, googleMapsDirectionsUrl } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact & rendez-vous",
  description:
    "Contactez Bourgogne Cars Prestige — 50 rue des Perrelles, 71710 Marmagne, France. Demande d'informations, rendez-vous, vente ou recherche d'automobile.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({
  searchParams,
}: PageProps<"/contact">) {
  const params = await searchParams;
  const motif = typeof params.motif === "string" ? params.motif : undefined;
  const vehicule = typeof params.vehicule === "string" ? params.vehicule : undefined;

  return (
    <div className="pt-[72px]">
      <Section>
        <div className="grid gap-14 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <header>
            <p className="eyebrow">Contact</p>
            <h1 className="font-display text-balance mt-4 text-4xl leading-tight md:text-6xl">
              Écrivez à la maison
            </h1>
            <p className="mt-6 text-base leading-relaxed text-ivory-dim md:text-lg">
              Une question, un projet, une automobile à confier ? La maison
              vous répond personnellement.
            </p>

            <dl className="mt-10 space-y-6">
              <div className="flex gap-4">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-champagne" aria-hidden />
                <div>
                  <dt className="text-sm font-semibold tracking-[0.12em] text-ivory uppercase">
                    Adresse
                  </dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-ivory-dim">
                    {company.legalName}
                    <br />
                    {company.address.street}
                    <br />
                    {company.address.postalCode} {company.address.city}
                    <br />
                    {company.address.country}
                  </dd>
                  <dd className="mt-3">
                    <a
                      href={googleMapsDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline !min-h-[42px] !px-5 !py-2"
                    >
                      <Navigation className="h-4 w-4" aria-hidden />
                      Itinéraire Google Maps
                    </a>
                  </dd>
                </div>
              </div>

              {/*
                Téléphone, e-mail et horaires : non communiqués à ce jour.
                Emplacements prêts — renseigner src/config/site.ts (TODO).
              */}
              <div className="flex gap-4">
                <Phone className="mt-1 h-5 w-5 shrink-0 text-champagne" aria-hidden />
                <div>
                  <dt className="text-sm font-semibold tracking-[0.12em] text-ivory uppercase">
                    Téléphone
                  </dt>
                  <dd className="mt-1.5 text-sm text-ivory-dim">
                    {company.phone ?? "Communiqué prochainement"}
                  </dd>
                </div>
              </div>
              <div className="flex gap-4">
                <Mail className="mt-1 h-5 w-5 shrink-0 text-champagne" aria-hidden />
                <div>
                  <dt className="text-sm font-semibold tracking-[0.12em] text-ivory uppercase">
                    E-mail
                  </dt>
                  <dd className="mt-1.5 text-sm text-ivory-dim">
                    {company.email ?? "Utilisez le formulaire ci-contre"}
                  </dd>
                </div>
              </div>
              <div className="flex gap-4">
                <Clock className="mt-1 h-5 w-5 shrink-0 text-champagne" aria-hidden />
                <div>
                  <dt className="text-sm font-semibold tracking-[0.12em] text-ivory uppercase">
                    Accueil
                  </dt>
                  <dd className="mt-1.5 text-sm text-ivory-dim">
                    {company.openingHours ?? "Sur rendez-vous"}
                  </dd>
                </div>
              </div>
            </dl>
          </header>

          <div className="border border-graphite-line bg-obsidian-soft p-6 md:p-10">
            <h2 className="sr-only">Formulaire de contact</h2>
            <ContactForm defaultMotif={motif} defaultVehicule={vehicule} />
          </div>
        </div>
      </Section>
    </div>
  );
}
