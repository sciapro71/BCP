import Link from "next/link";
import { company, formattedAddress } from "@/config/site";
import { Wordmark } from "@/components/ui/Wordmark";

const navColumns = [
  {
    title: "La Maison",
    links: [
      { href: "/la-maison", label: "Depuis 2014" },
      { href: "/la-maison#archives", label: "Les archives" },
      { href: "/contact", label: "Contact" },
      { href: "/contact?motif=rendez-vous", label: "Prendre rendez-vous" },
    ],
  },
  {
    title: "Automobiles",
    links: [
      { href: "/collection", label: "Collection" },
      { href: "/vendre", label: "Vendre un véhicule" },
      { href: "/recherche-personnalisee", label: "Recherche personnalisée" },
    ],
  },
  {
    title: "Informations",
    links: [
      { href: "/mentions-legales", label: "Mentions légales" },
      { href: "/confidentialite", label: "Politique de confidentialité" },
      { href: "/credits", label: "Crédits" },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-graphite-line bg-obsidian-soft">
      <div className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Wordmark />
            <address className="mt-6 text-sm leading-relaxed text-ivory-dim not-italic">
              {company.legalName}
              <br />
              {company.address.street}
              <br />
              {company.address.postalCode} {company.address.city}
              <br />
              {company.address.country}
            </address>
            {/*
              Réseaux sociaux : volontairement absents tant que les URLs
              officielles n'ont pas été vérifiées (TODO dans src/config/site.ts).
            */}
          </div>

          {navColumns.map((col) => (
            <nav key={col.title} aria-label={`Pied de page — ${col.title}`}>
              <h2 className="eyebrow">{col.title}</h2>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-ivory-dim transition-colors hover:text-champagne-bright"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="gauge-divider mt-14">
          <span className="tick" aria-hidden />
        </div>

        <div className="mt-8 flex flex-col gap-3 text-xs leading-relaxed text-ivory-dim/80 md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {company.legalName} — {company.legalForm} ·
            SIREN {company.siren} · {formattedAddress}
          </p>
          <p>
            Expérience 3D :{" "}
            <Link href="/credits" className="underline decoration-graphite-line underline-offset-4 hover:text-champagne-bright">
              crédits &amp; licences
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
