"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Component,
  useEffect,
  useRef,
  type ReactNode,
} from "react";

const E30Viewer = dynamic(
  () => import("./E30Viewer").then((m) => m.E30Viewer),
  { ssr: false, loading: () => null },
);

/**
 * Toute défaillance imprévue de la partie 3D est contenue ici : le hero
 * (titre, sous-titre, boutons, fond de studio) reste intact quoi qu'il arrive.
 */
class ViewerBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("[hero-3d] Rendu 3D interrompu, le hero reste affiché.", error);
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Hero « maison de vente » : le nom BOURGOGNE CARS PRESTIGE en très grand
 * à gauche, la BMW M3 E30 interactive à droite, légèrement plus basse,
 * dont l'avant vient discrètement chevaucher la fin du titre (profondeur).
 */
export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const viewerShiftRef = useRef<HTMLDivElement>(null);

  // Très léger parallaxe du conteneur 3D selon la souris — ordinateur
  // uniquement, désactivé si le visiteur préfère réduire les animations.
  useEffect(() => {
    const section = sectionRef.current;
    const target = viewerShiftRef.current;
    if (!section || !target) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      window.matchMedia("(pointer: coarse)").matches
    ) {
      return;
    }

    const onMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const dy = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      target.style.transform = `translate3d(${dx * 8}px, ${dy * 5}px, 0)`;
    };
    const onLeave = () => {
      target.style.transform = "translate3d(0, 0, 0)";
    };

    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Bourgogne Cars Prestige — maison automobile en Bourgogne"
      className="relative overflow-hidden bg-obsidian"
    >
      {/* Fond de showroom commun à toute la section */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 85% at 55% 40%, #16140f 0%, #0c0b09 52%, #080808 100%)",
        }}
      />

      <div className="relative mx-auto flex min-h-svh w-full max-w-[1560px] flex-col px-5 pt-[100px] pb-10 md:px-8 lg:pt-[72px] lg:pb-0">
        <div className="grid flex-1 lg:grid-cols-[minmax(0,44%)_minmax(0,56%)] lg:items-stretch">
          {/* ── Le nom de la maison ─────────────────────────────────────── */}
          <div className="relative z-10 pt-4 lg:flex lg:flex-col lg:justify-center lg:pt-10">
            <p className="eyebrow">Maison automobile · Bourgogne</p>
            <h1 className="mt-6 text-ivory">
              <span className="hero-word-a block">Bourgogne</span>
              <span className="hero-word-b block">Cars&nbsp;Prestige</span>
            </h1>
            <p
              className="mt-7 text-[0.72rem] font-semibold tracking-[0.2em] whitespace-nowrap text-ivory-dim uppercase md:text-sm md:tracking-[0.3em]"
              aria-label="Sportives, Prestige, Collection"
            >
              Sportives <span className="text-champagne" aria-hidden>·</span>{" "}
              Prestige <span className="text-champagne" aria-hidden>·</span>{" "}
              Collection
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/collection" className="btn btn-primary">
                Découvrir la collection
              </Link>
              <Link href="/vendre" className="btn btn-outline">
                Confier un véhicule
              </Link>
            </div>
          </div>

          {/* ── La M3 E30, à droite et légèrement plus basse ───────────── */}
          {/* z-20 : l'avant de la voiture (fond transparent) peut chevaucher
              la fin des lettres sans jamais masquer un texte important. */}
          <div className="relative z-20 mt-8 lg:mt-0 lg:flex lg:items-end lg:pb-14">
            <div
              ref={viewerShiftRef}
              className="relative h-[42svh] min-h-[320px] w-full transition-transform duration-300 ease-out lg:h-[74%] lg:min-h-[460px] lg:-ml-[9%] lg:w-[109%]"
            >
              <ViewerBoundary>
                <E30Viewer />
              </ViewerBoundary>
            </div>
          </div>
        </div>

        {/* Indicateur de scroll */}
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-6 left-5 z-10 hidden items-center gap-3 md:left-8 lg:flex"
        >
          <span className="scroll-cue" />
          <span className="text-[0.6rem] tracking-[0.3em] text-ivory-dim uppercase">
            Défiler
          </span>
        </div>
      </div>
    </section>
  );
}
