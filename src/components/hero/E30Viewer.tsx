"use client";

import { useEffect, useRef, useState } from "react";
import { Move3d, Undo2 } from "lucide-react";
import {
  E30_MODELS,
  SKETCHFAB_VIEWER_SCRIPT,
  type SketchfabModel,
} from "@/config/sketchfab-models";

/* ── Typage minimal du Viewer API officiel de Sketchfab ─────────────────── */

type SketchfabApi = {
  start: () => void;
  addEventListener: (event: string, callback: () => void) => void;
};

type SketchfabClient = {
  init: (uid: string, options: Record<string, unknown>) => void;
};

declare global {
  interface Window {
    Sketchfab?: new (iframe: HTMLIFrameElement) => SketchfabClient;
  }
}

/* Chargement unique du script officiel, uniquement côté navigateur. */
let viewerScriptPromise: Promise<void> | null = null;

function loadViewerScript(): Promise<void> {
  if (window.Sketchfab) return Promise.resolve();
  if (viewerScriptPromise) return viewerScriptPromise;
  viewerScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SKETCHFAB_VIEWER_SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      viewerScriptPromise = null;
      reject(new Error("Script Sketchfab indisponible"));
    };
    document.head.appendChild(script);
  });
  return viewerScriptPromise;
}

type Phase = "idle" | "loading" | "ready" | "failed";

/** Délai maximal accordé à chaque modèle avant de passer au suivant. */
const INIT_TIMEOUT_MS = 12_000;

/**
 * BMW M3 E30 interactive, servie par le lecteur officiel Sketchfab.
 *
 * Sécurité mémoire mobile : sur écran tactile, RIEN n'est chargé tant que le
 * visiteur n'a pas touché « Explorer la M3 en 3D » — la page d'accueil reste
 * très légère (les WebGL lourds au chargement peuvent faire planter Safari
 * iOS sur les appareils modestes). Sur ordinateur, la scène démarre seule.
 *
 * Les modèles sont essayés dans l'ordre (le plus léger d'abord sur mobile) ;
 * un échec bascule silencieusement sur le suivant. Si tout échoue, le fond
 * de studio reste en place : jamais d'écran vide, jamais de message
 * technique pour le visiteur.
 */
export function E30Viewer() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [activeModel, setActiveModel] = useState<SketchfabModel | null>(null);
  const [coarsePointer, setCoarsePointer] = useState<boolean | null>(null);
  const [activated, setActivated] = useState(false);
  const [touchActive, setTouchActive] = useState(false);

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    setCoarsePointer(coarse);
    // Ordinateur : démarrage automatique. Mobile : attend le geste du visiteur.
    if (!coarse) setActivated(true);
  }, []);

  useEffect(() => {
    if (!activated || coarsePointer === null) return;
    let cancelled = false;
    let timer = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Sur mobile, le modèle low-poly passe en priorité : fluide et sobre en
    // mémoire. Sur ordinateur, le modèle le plus détaillé d'abord.
    const models = coarsePointer ? [...E30_MODELS].reverse() : [...E30_MODELS];

    setPhase("loading");

    const tryModel = (index: number) => {
      if (cancelled) return;
      if (index >= models.length) {
        setPhase("failed");
        return;
      }
      const iframe = iframeRef.current;
      if (!iframe || !window.Sketchfab) {
        setPhase("failed");
        return;
      }

      const model = models[index];
      let settled = false;
      const next = () => {
        if (settled || cancelled) return;
        settled = true;
        window.clearTimeout(timer);
        console.warn(
          `[hero-3d] Modèle Sketchfab « ${model.title} » indisponible, bascule sur le suivant.`,
        );
        tryModel(index + 1);
      };

      timer = window.setTimeout(next, INIT_TIMEOUT_MS);

      new window.Sketchfab(iframe).init(model.uid, {
        success: (api: SketchfabApi) => {
          // Démarrage explicite : ne dépend pas de la prise en compte
          // d'`autostart` selon les versions du lecteur.
          try {
            api.start();
          } catch {
            /* le lecteur peut déjà avoir démarré via autostart */
          }
          api.addEventListener("viewerready", () => {
            if (settled || cancelled) return;
            settled = true;
            window.clearTimeout(timer);
            setActiveModel(model);
            setPhase("ready");
          });
        },
        error: next,
        // Présentation : démarrage auto, rotation lente et élégante
        // (désactivée si le visiteur préfère réduire les animations).
        autostart: 1,
        preload: coarsePointer ? 0 : 1,
        transparent: 1,
        autospin: reduced ? 0 : 0.2,
        // La molette reste dédiée au défilement de la page.
        scrollwheel: 0,
        ui_hint: 0,
        ui_theme: "dark",
      });
    };

    loadViewerScript()
      .then(() => tryModel(0))
      .catch(() => {
        if (!cancelled) setPhase("failed");
      });

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [activated, coarsePointer]);

  const ready = phase === "ready";
  const interactive = ready && (!coarsePointer || touchActive);

  return (
    <div className="relative h-full w-full">
      {/* Fond de studio — toujours présent : pendant le chargement comme en
          cas d'échec complet, la scène n'est jamais vide ni blanche.
          Dégradés fondus vers le transparent pour se marier sans couture
          avec le fond de la section (et le chevauchement du titre). */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(85% 55% at 62% 80%, rgba(184,154,99,0.12) 0%, transparent 62%), radial-gradient(75% 65% at 55% 45%, rgba(38,34,26,0.55) 0%, transparent 75%)",
        }}
      />
      {/* Assise lumineuse au sol, sous le véhicule */}
      <div
        aria-hidden
        className="absolute inset-x-[8%] bottom-[6%] h-[26%]"
        style={{
          background:
            "radial-gradient(50% 60% at 50% 55%, rgba(242,238,230,0.09) 0%, transparent 72%)",
        }}
      />

      {activated && phase !== "failed" ? (
        <div
          className={`absolute inset-0 transition-opacity duration-1000 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
          style={{ pointerEvents: interactive ? "auto" : "none" }}
        >
          {/*
            L'iframe est pilotée par le Viewer API officiel (init ci-dessus),
            qui renseigne lui-même son `src`. L'attribution Sketchfab affichée
            dans le lecteur est obligatoire et volontairement conservée.
          */}
          <iframe
            ref={iframeRef}
            title="BMW M3 E30 — présentation 3D interactive (lecteur Sketchfab)"
            className="h-full w-full border-0"
            allow="autoplay; fullscreen; xr-spatial-tracking"
            allowFullScreen
          />
        </div>
      ) : null}

      {/* Invitation avant chargement (mobile) : présentation sobre */}
      {coarsePointer && !activated ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-6 text-center">
          <p className="eyebrow">BMW M3 E30 · Showroom interactif</p>
          <p className="max-w-xs text-sm leading-relaxed text-ivory-dim">
            Faites tourner la M3 du bout du doigt — le chargement 3D ne
            démarre que si vous le souhaitez.
          </p>
          <button
            type="button"
            onClick={() => {
              setActivated(true);
              setTouchActive(true);
            }}
            className="btn btn-primary !min-h-[48px]"
          >
            <Move3d className="h-4 w-4" aria-hidden />
            Explorer la M3 en 3D
          </button>
        </div>
      ) : null}

      {/* Statut de chargement, discret et honnête */}
      {phase === "loading" ? (
        <p
          role="status"
          className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[0.6rem] tracking-[0.3em] whitespace-nowrap text-ivory-dim/80 uppercase"
        >
          Showroom 3D · chargement
        </p>
      ) : null}

      {/* Retour à la navigation normale après activation tactile */}
      {ready && coarsePointer && touchActive ? (
        <div className="absolute inset-x-0 top-3 flex justify-center">
          <button
            type="button"
            onClick={() => setTouchActive(false)}
            className="btn btn-outline !min-h-[40px] !px-4 !py-2 text-[0.65rem]"
          >
            <Undo2 className="h-3.5 w-3.5 text-champagne" aria-hidden />
            Revenir au site
          </button>
        </div>
      ) : null}
      {/* Réactivation simple si le visiteur veut reprendre la main */}
      {ready && coarsePointer && !touchActive ? (
        <div className="absolute inset-x-0 bottom-5 flex justify-center">
          <button
            type="button"
            onClick={() => setTouchActive(true)}
            className="btn btn-outline !min-h-[44px] !px-5 !py-2.5 text-[0.7rem]"
          >
            <Move3d className="h-4 w-4 text-champagne" aria-hidden />
            Reprendre la main
          </button>
        </div>
      ) : null}

      {/* Attribution du modèle réellement affiché (licence CC Attribution) */}
      {ready && activeModel ? (
        <p className="absolute right-2 -bottom-7 text-[0.62rem] tracking-wide text-ivory-dim/70">
          Modèle 3D :{" "}
          <a
            href={activeModel.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-graphite-line underline-offset-2 hover:text-champagne-bright"
          >
            {activeModel.title}
          </a>{" "}
          par {activeModel.author} — CC BY, via Sketchfab
        </p>
      ) : null}
    </div>
  );
}
