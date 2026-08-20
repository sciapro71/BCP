import type { Metadata, Viewport } from "next";
import { Manrope, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { company, site } from "@/config/site";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.defaultTitle,
    template: site.titleTemplate,
  },
  description: site.description,
  keywords: [
    "voiture de sport Bourgogne",
    "voiture de collection Saône-et-Loire",
    "automobile de prestige Marmagne",
    "vente voiture premium Bourgogne",
    "Bourgogne Cars Prestige",
  ],
  openGraph: {
    type: "website",
    locale: site.locale,
    siteName: site.name,
    title: site.defaultTitle,
    description: site.description,
    images: [{ url: site.ogImage, width: 1200, height: 630, alt: "Automobiles devant le showroom Bourgogne Cars Prestige" }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.defaultTitle,
    description: site.description,
    images: [site.ogImage],
  },
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#080808",
  width: "device-width",
  initialScale: 1,
};

/** Données structurées AutoDealer — uniquement des informations vérifiées. */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "AutoDealer",
  name: company.legalName,
  alternateName: company.shortName,
  description: company.activity,
  foundingDate: company.founded,
  url: site.url,
  image: `${site.url}${site.ogImage}`,
  address: {
    "@type": "PostalAddress",
    streetAddress: company.address.street,
    postalCode: company.address.postalCode,
    addressLocality: company.address.city,
    addressRegion: company.address.region,
    addressCountry: company.address.countryCode,
  },
  areaServed: ["Marmagne", "Bourgogne", "Saône-et-Loire", "France"],
  identifier: {
    "@type": "PropertyValue",
    propertyID: "SIREN",
    value: company.siren.replace(/\s/g, ""),
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${playfair.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="grain flex min-h-full flex-col bg-obsidian text-ivory">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <a
          href="#contenu"
          className="sr-only z-100 bg-ivory px-4 py-2 text-obsidian focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
        >
          Aller au contenu
        </a>
        <Header />
        <main id="contenu" className="flex-1">
          {children}
        </main>
        <Footer />
        <CustomCursor />
      </body>
    </html>
  );
}
