"use client";

import { useEffect, useRef, useState } from "react";
import { Move3d, Undo2 } from "lucide-react";
import {
  E30_MODELS,
  SKETCHFAB_VIEWER_SCRIPT,
  type SketchfabModel,
} from "@/config/sketchfab-models";

/* ── Typage minimal du Viewer API officiel de Sketchfab ─────────────────── */

type Vec3 = [number, number, number];

type SketchfabApi = {
  start: () => void;
  addEventListener: (event: string, callback: () => void) => void;
  recenterCamera: (callback?: (err: unknown) => void) => void;
  getCameraLookAt: (
    callback: (err: unknown, camera: { position: Vec3; target: Vec3 }) => void,
  ) => void;
  setCameraLookAt: (
    position: Vec3,
    target: Vec3,
    duration?: number,
    callback?: (err: unknown) => void,
  ) => void;
};

/**
 * Cadrage de présentation : caméra recentrée sur la voiture puis reculée,
 * pour une composition aérée où le véhicule entier reste dans le cadre
 * pendant la rotation.
 */
const CAMERA_PULLBACK = 1.22;

function frameCamera(api: SketchfabApi) {
  try {
    api.recenterCamera(() => {
      api.getCameraLookAt((err, camera) => {
        if (err || !camera) return;
        const { position: p, target: t } = camera;
        const pulledBack: Vec3 = [
          t[0] + (p[0] - t[0]) * CAMERA_PULLBACK,
          t[1] + (p[1] - t[1]) * CAMERA_PULLBACK,
          t[2] + (p[2] - t[2]) * CAMERA_PULLBACK,
        ];
        api.setCameraLookAt(pulledBack, t, 0.8);
      });
    });
  } catch {
    /* en cas d'API partielle, on garde le cadrage par défaut du modèle */
  }
}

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
 * Garde-fou anti-plantage : « pending » est posé juste avant le chargement
 * 3D et retiré dès que le lecteur est prêt (ou en échec propre, ou quand la
 * page se ferme normalement). Si un appareil fragile crashe pendant le
 * chargement, rien ne retire la marque — à la visite suivante, la 3D n'est
 * plus lancée automatiquement (bouton à la place) : pas de boucle de
 * plantage Safari.
 */
const GUARD_KEY = "bcp-hero3d-guard";

function readGuardPending(): boolean {
  try {
    return sessionStorage.getItem(GUARD_KEY) === "pending";
  } catch {
    return false;
  }
}

function setGuard(pending: boolean) {
  try {
    if (pending) sessionStorage.setItem(GUARD_KEY, "pending");
    else sessionStorage.removeItem(GUARD_KEY);
  } catch {
    /* stockage indisponible : on continue sans garde-fou */
  }
}

/**
 * BMW M3 E30 interactive, servie par le lecteur officiel Sketchfab.
 *
 * - La voiture s'affiche automatiquement partout, mobile compris — sur
 *   téléphone : modèle low-poly en priorité, textures plafonnées à 1024 px
 *   et préchargement coupé, pour rester dans le budget mémoire de Safari.
 * - Les modèles sont essayés dans l'ordre ; un échec bascule sur le suivant.
 * - Si tout échoue, le fond de studio reste en place : jamais d'écran vide,
 *   jamais de message technique.
 * - Sur tactile, le lecteur reste inerte tant que le visiteur n'a pas touché
 *   « Explorer la M3 en 3D » : le défilement de la page reste normal.
 */
export function E30Viewer() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [activeModel, setActiveModel] = useState<SketchfabModel | null>(null);
  const [coarsePointer, setCoarsePointer] = useState<boolean | null>(null);
  const [activated, setActivated] = useState(false);
  const [guardBlocked, setGuardBlocked] = useState(false);
  const [touchActive, setTouchActive] = useState(false);

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    setCoarsePointer(coarse);
    if (coarse && readGuardPending()) {
      // Un chargement 3D précédent ne s'est pas terminé (probable crash) :
      // on n'insiste pas automatiquement, le visiteur garde le bouton.
      setGuardBlocked(true);
      return;
    }
    setActivated(true);
  }, []);

  useEffect(() => {
    if (!activated || coarsePointer === null) return;
    let cancelled = false;
    let timer = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Mobile : le modèle low-poly d'abord (fluide, sobre en mémoire).
    // Ordinateur : le modèle le plus détaillé d'abord.
    const models = coarsePointer ? [...E30_MODELS].reverse() : [...E30_MODELS];

    setPhase("loading");
    setGuard(true);
    const clearGuard = () => setGuard(false);
    // Une navigation normale pendant le chargement ne doit pas être comptée
    // comme un plantage (un vrai crash, lui, ne déclenche aucun événement).
    window.addEventListener("pagehide", clearGuard);

    const finish = (ok: boolean, model?: SketchfabModel) => {
      clearGuard();
      window.removeEventListener("pagehide", clearGuard);
      if (cancelled) return;
      if (ok && model) {
        setActiveModel(model);
        setPhase("ready");
      } else {
        setPhase("failed");
      }
    };

    const tryModel = (index: number) => {
      if (cancelled) return;
      if (index >= models.length) {
        finish(false);
        return;
      }
      const iframe = iframeRef.current;
      if (!iframe || !window.Sketchfab) {
        finish(false);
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
            frameCamera(api);
            finish(true, model);
          });
        },
        error: next,
        // Présentation : démarrage auto, rotation lente et élégante
        // (désactivée si le visiteur préfère réduire les animations).
        autostart: 1,
        transparent: 1,
        // Pas d'animation d'entrée : le cadrage recentré/reculé de
        // frameCamera() s'applique dès la première image.
        camera: 0,
        autospin: reduced ? 0 : 0.2,
        // La molette reste dédiée au défilement de la page.
        scrollwheel: 0,
        ui_hint: 0,
        ui_theme: "dark",
        // Budget mémoire mobile : préchargement coupé, textures plafonnées.
        preload: coarsePointer ? 0 : 1,
        ...(coarsePointer ? { max_texture_size: 1024 } : {}),
      });
    };

    loadViewerScript()
      .then(() => tryModel(0))
      .catch(() => finish(false));

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", clearGuard);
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

      {/* Garde-fou déclenché : la 3D ne se relance qu'à la demande */}
      {guardBlocked && !activated ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 px-6 text-center">
          <p className="eyebrow">BMW M3 E30 · Showroom interactif</p>
          <p className="max-w-xs text-sm leading-relaxed text-ivory-dim">
            Faites tourner la M3 du bout du doigt — touchez le bouton pour
            charger la scène 3D.
          </p>
          <button
            type="button"
            onClick={() => {
              setGuard(false);
              setGuardBlocked(false);
              setTouchActive(true);
              setActivated(true);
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

      {/* Tactile : activer la manipulation au doigt */}
      {ready && coarsePointer && !touchActive ? (
        <div className="absolute inset-x-0 bottom-5 flex justify-center">
          <button
            type="button"
            onClick={() => setTouchActive(true)}
            className="btn btn-outline !min-h-[44px] !px-5 !py-2.5 text-[0.7rem]"
          >
            <Move3d className="h-4 w-4 text-champagne" aria-hidden />
            Explorer la M3 en 3D
          </button>
        </div>
      ) : null}
      {/* Tactile : rendre la main au défilement de la page */}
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
