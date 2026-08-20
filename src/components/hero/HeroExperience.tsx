"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createShowroomState } from "@/components/three/showroom-state";
import {
  DEFAULT_PAINT,
  PAINT_COLORS,
  type PaintKey,
} from "@/components/three/car-config";

const CarCanvas = dynamic(
  () => import("@/components/three/CarCanvas").then((m) => m.CarCanvas),
  { ssr: false },
);

gsap.registerPlugin(ScrollTrigger);

const CHAPTERS = [
  {
    key: "design",
    eyebrow: "01 · Design",
    title: "Une silhouette avant tout",
    text: "Une belle automobile se lit de profil : proportions, ligne de caisse, tension des surfaces. C'est ce regard que la maison porte sur chaque voiture qu'elle choisit.",
  },
  {
    key: "mecanique",
    eyebrow: "02 · Mécanique",
    title: "Ce qui se cache sous le capot",
    text: "Une mécanique saine et documentée vaut mieux qu'un long discours. Chaque véhicule est présenté avec son historique connu, sans promesse superflue.",
  },
  {
    key: "heritage",
    eyebrow: "03 · Héritage",
    title: "Des automobiles qui racontent",
    text: "Sportives, prestige, collection : la maison s'intéresse aux automobiles qui ont quelque chose à transmettre — une époque, un savoir-faire, une émotion.",
  },
] as const;

function detectWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl2") ?? canvas.getContext("webgl"),
    );
  } catch {
    return false;
  }
}

export function HeroExperience() {
  const state = useMemo(() => createShowroomState(), []);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const heroTextRef = useRef<HTMLDivElement>(null);
  const finalRef = useRef<HTMLDivElement>(null);
  const chapterRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [mount3D, setMount3D] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [loadingActive, setLoadingActive] = useState(false);
  const [paint, setPaint] = useState<PaintKey>(DEFAULT_PAINT);
  const [reduced, setReduced] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  // ── Détection des capacités et préférences ──────────────────────────────
  useEffect(() => {
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarseMq = window.matchMedia("(pointer: coarse)");
    state.reducedMotion = reducedMq.matches;
    state.isCoarsePointer = coarseMq.matches;
    setReduced(reducedMq.matches);
    const ok = detectWebGL();
    setWebglOk(ok);

    // La 3D se charge après le contenu essentiel (jamais bloquante).
    if (ok) {
      const start = () => setMount3D(true);
      if (typeof window.requestIdleCallback === "function") {
        const id = window.requestIdleCallback(start, { timeout: 2500 });
        return () => window.cancelIdleCallback(id);
      }
      const timer = window.setTimeout(start, 600);
      return () => window.clearTimeout(timer);
    }
  }, [state]);

  // ── Cinématique d'introduction ──────────────────────────────────────────
  // Progression calculée en temps réel dans CameraRig (robuste aux bas FPS,
  // là où un tween GSAP serait gelé par le lag smoothing).
  useEffect(() => {
    if (!canvasReady) return;
    if (state.reducedMotion) {
      state.intro.value = 1;
      return;
    }
    state.introStart.value = performance.now();
  }, [canvasReady, state]);

  // ── Narration au scroll ─────────────────────────────────────────────────
  useEffect(() => {
    if (reduced) return;
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const ctx = gsap.context(() => {
      // Progression globale transmise à la scène 3D (caméra, capot…).
      ScrollTrigger.create({
        trigger: wrapper,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          state.scroll.value = self.progress;
        },
      });

      // Chorégraphie des textes, synchronisée sur la même échelle 0→1.
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: wrapper,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });
      tl.to(heroTextRef.current, { autoAlpha: 0, y: -46, duration: 0.06 }, 0);

      const windows: Array<[number, number]> = [
        [0.08, 0.3],
        [0.38, 0.6],
        [0.76, 0.88],
      ];
      chapterRefs.current.forEach((el, i) => {
        if (!el) return;
        const [start, end] = windows[i];
        tl.fromTo(
          el,
          { autoAlpha: 0, y: 42 },
          { autoAlpha: 1, y: 0, duration: 0.06 },
          start,
        );
        tl.to(el, { autoAlpha: 0, y: -34, duration: 0.05 }, end - 0.05);
      });

      tl.fromTo(
        finalRef.current,
        { autoAlpha: 0, y: 30 },
        { autoAlpha: 1, y: 0, duration: 0.06 },
        0.93,
      );
    }, wrapper);

    return () => ctx.revert();
  }, [reduced, state]);

  // ── Parallaxe pointeur + rotation manuelle du véhicule ──────────────────
  useEffect(() => {
    const sticky = stickyRef.current;
    if (!sticky) return;

    let dragging = false;
    let lastX = 0;

    const onMove = (e: PointerEvent) => {
      const rect = sticky.getBoundingClientRect();
      state.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      state.pointer.y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      if (dragging) {
        state.manualYaw.target += (e.clientX - lastX) * 0.004;
        lastX = e.clientX;
      }
    };
    const onDown = (e: PointerEvent) => {
      // Ne capture pas les interactions sur les liens/boutons superposés.
      if ((e.target as Element).closest("a, button")) return;
      dragging = true;
      lastX = e.clientX;
    };
    const onUp = () => {
      dragging = false;
    };

    sticky.addEventListener("pointermove", onMove, { passive: true });
    sticky.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    return () => {
      sticky.removeEventListener("pointermove", onMove);
      sticky.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
    };
  }, [state]);

  const onPaintChange = useCallback(
    (key: PaintKey) => {
      state.paint.key = key;
      setPaint(key);
    },
    [state],
  );

  const onProgress = useCallback((p: number, active: boolean) => {
    setLoadProgress(Math.round(p));
    setLoadingActive(active);
  }, []);

  const onReady = useCallback(() => setCanvasReady(true), []);

  const show3D = mount3D && webglOk;

  return (
    <>
      <section
        ref={wrapperRef}
        aria-label="Présentation Bourgogne Cars Prestige"
        className="relative"
        style={{ height: reduced ? "100svh" : "520vh" }}
      >
        <div
          ref={stickyRef}
          className="sticky top-0 h-svh overflow-hidden bg-obsidian"
        >
          {/* Fond : halo de showroom */}
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(120% 85% at 50% 38%, #1a1814 0%, #0d0c0a 48%, #080808 100%)",
            }}
          />

          {/* Poster (LCP + fallback sans WebGL) */}
          <Image
            src="/images/hero-poster.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className={`object-cover transition-opacity duration-1000 ${
              canvasReady ? "opacity-0" : "opacity-100"
            }`}
          />

          {show3D ? (
            <div
              className={`absolute inset-0 transition-opacity duration-1000 ${
                canvasReady ? "opacity-100" : "opacity-0"
              }`}
            >
              <CarCanvas state={state} onReady={onReady} onProgress={onProgress} />
            </div>
          ) : null}

          {/* Assise de lisibilité du texte (haut d'écran sur mobile) */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[52%] md:hidden"
            style={{
              background:
                "linear-gradient(to bottom, rgba(6,6,6,0.82) 0%, rgba(6,6,6,0.45) 62%, transparent 100%)",
            }}
          />

          {/* Assise de lisibilité du texte (colonne gauche sur desktop) */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 left-0 hidden w-[46%] md:block"
            style={{
              background:
                "linear-gradient(to right, rgba(6,6,6,0.72) 0%, rgba(6,6,6,0.35) 55%, transparent 100%)",
            }}
          />

          {/* Vignette cinéma */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(105% 90% at 50% 45%, transparent 55%, rgba(4,4,4,0.55) 100%)",
            }}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-obsidian to-transparent"
          />

          {/* Chargement réel de la scène */}
          {show3D && loadingActive && !canvasReady ? (
            <p
              className="absolute right-5 bottom-6 z-10 text-[0.65rem] tracking-[0.3em] text-ivory-dim uppercase md:right-8"
              role="status"
            >
              Showroom · {loadProgress}%
            </p>
          ) : null}

          {/* ── Texte du hero ─────────────────────────────────────────── */}
          <div
            ref={heroTextRef}
            className="absolute inset-x-0 top-[16svh] z-10 px-5 md:top-[20svh] md:px-8"
          >
            <div className="mx-auto max-w-7xl">
              <p className="eyebrow">Maison automobile en Bourgogne depuis 2014</p>
              <h1 className="font-display mt-5 text-[2.6rem] leading-[1.04] md:text-7xl">
                <span className="block">Sportives. Prestige.</span>
                <span className="block text-champagne-bright">Collection.</span>
              </h1>
              <p className="mt-6 max-w-md text-base leading-relaxed text-ivory-dim md:text-lg">
                Des automobiles choisies pour ce qu&apos;elles racontent autant
                que pour ce qu&apos;elles procurent.
              </p>
              <div className="mt-9 flex flex-wrap gap-4">
                <Link href="/collection" className="btn btn-primary">
                  Découvrir la collection
                </Link>
                <Link href="/vendre" className="btn btn-outline">
                  Confier un véhicule
                </Link>
              </div>
            </div>
          </div>

          {/* ── Chapitres narratifs ───────────────────────────────────── */}
          {!reduced &&
            CHAPTERS.map((c, i) => (
              <div
                key={c.key}
                ref={(el) => {
                  chapterRefs.current[i] = el;
                }}
                className="pointer-events-none invisible absolute inset-x-0 bottom-[14svh] z-10 px-5 opacity-0 md:bottom-[18svh] md:px-8"
              >
                <div className="mx-auto max-w-7xl">
                  <div className="max-w-md border-l border-champagne/40 pl-5 md:pl-7">
                    <p className="eyebrow">{c.eyebrow}</p>
                    <h2 className="font-display mt-3 text-2xl text-ivory md:text-4xl">
                      {c.title}
                    </h2>
                    <p className="mt-4 text-sm leading-relaxed text-ivory-dim md:text-base">
                      {c.text}
                    </p>
                  </div>
                </div>
              </div>
            ))}

          {/* ── Retour final + CTA ────────────────────────────────────── */}
          {!reduced ? (
            <div
              ref={finalRef}
              className="invisible absolute inset-x-0 bottom-[16svh] z-10 px-5 text-center opacity-0"
            >
              <p className="eyebrow">La sélection du moment</p>
              <div className="mt-6">
                <Link href="/collection" className="btn btn-primary">
                  Découvrir la collection
                </Link>
              </div>
            </div>
          ) : null}

          {/* ── Sélecteur de teintes ──────────────────────────────────── */}
          {show3D ? (
            <fieldset
              className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 border border-graphite-line/80 bg-obsidian/70 px-4 py-2.5 backdrop-blur-sm md:bottom-8"
              aria-label="Teinte de carrosserie"
            >
              <legend className="sr-only">Teinte de carrosserie</legend>
              {PAINT_COLORS.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => onPaintChange(c.key)}
                  aria-pressed={paint === c.key}
                  aria-label={`Teinte ${c.label}`}
                  title={c.label}
                  className={`h-6 w-6 rounded-full border transition-transform duration-300 ${
                    paint === c.key
                      ? "scale-125 border-champagne-bright"
                      : "border-ivory/25 hover:scale-110"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </fieldset>
          ) : null}

          {/* Indicateur de scroll */}
          <div
            aria-hidden
            className="absolute bottom-6 left-5 z-10 hidden items-center gap-3 md:flex md:left-8"
          >
            <span className="scroll-cue" />
            <span className="text-[0.6rem] tracking-[0.3em] text-ivory-dim uppercase">
              Défiler
            </span>
          </div>
        </div>
      </section>

      {/* Version accessible des chapitres quand les animations sont réduites */}
      {reduced ? (
        <section aria-label="La démarche de la maison" className="px-5 py-16 md:px-8">
          <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
            {CHAPTERS.map((c) => (
              <div key={c.key} className="border-l border-champagne/40 pl-5">
                <p className="eyebrow">{c.eyebrow}</p>
                <h2 className="font-display mt-3 text-2xl text-ivory">{c.title}</h2>
                <p className="mt-4 text-sm leading-relaxed text-ivory-dim">{c.text}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
