"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Wordmark } from "@/components/ui/Wordmark";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/collection", label: "Collection" },
  { href: "/vendre", label: "Vendre un véhicule" },
  { href: "/recherche-personnalisee", label: "Recherche personnalisée" },
  { href: "/la-maison", label: "La Maison" },
  { href: "/contact", label: "Contact" },
] as const;

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Verrouille le scroll de fond quand le menu mobile est ouvert.
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled || open
          ? "border-b border-graphite-line bg-obsidian/92 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-5 md:px-8">
        <Link href="/" aria-label="Bourgogne Cars Prestige — accueil" className="shrink-0">
          <Wordmark />
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-7 xl:flex">
          {links.slice(1).map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="nav-link"
              aria-current={pathname === l.href ? "page" : undefined}
            >
              {l.label}
            </Link>
          ))}
          <Link href="/contact?motif=rendez-vous" className="btn btn-outline !min-h-[42px] !px-5 !py-2">
            Prendre rendez-vous
          </Link>
        </nav>

        <button
          type="button"
          className="flex h-12 w-12 items-center justify-center text-ivory xl:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
        </button>
      </div>

    </header>

      {/*
        Menu mobile plein écran — volontairement HORS du <header> : son
        backdrop-filter ferait du header le containing block du panneau
        `position: fixed`, qui se retrouverait à hauteur nulle.
      */}
      <div
        id="menu-mobile"
        ref={panelRef}
        className={`fixed inset-x-0 top-[72px] bottom-0 z-40 flex-col overflow-y-auto bg-obsidian/97 backdrop-blur-lg xl:hidden ${
          open ? "flex" : "hidden"
        }`}
      >
        <nav aria-label="Navigation mobile" className="flex flex-col gap-1 px-6 py-8">
          {links.map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={pathname === l.href ? "page" : undefined}
              onClick={() => setOpen(false)}
              className="font-display border-b border-graphite-line py-4 text-2xl text-ivory transition-colors hover:text-champagne-bright"
              style={{ transitionDelay: `${i * 30}ms` }}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/contact?motif=rendez-vous"
            onClick={() => setOpen(false)}
            className="btn btn-primary mt-8"
          >
            Prendre rendez-vous
          </Link>
          <p className="eyebrow mt-10 !tracking-[0.2em] text-ivory-dim">
            Marmagne · Bourgogne · depuis 2014
          </p>
        </nav>
      </div>
    </>
  );
}
