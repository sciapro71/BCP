"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

/**
 * Visionneuse 360° : consomme une séquence de 24 à 48 photographies prises
 * sur plateau tournant (public/images/vehicules/<slug>/360/). Glisser au
 * doigt ou à la souris fait tourner le véhicule.
 *
 * Le composant est prêt : il suffit de renseigner `rotation360` dans la
 * fiche véhicule pour qu'il apparaisse automatiquement.
 */
export function Rotation360({
  frames,
  vehicleName,
}: {
  frames: string[];
  vehicleName: string;
}) {
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragState = useRef({ dragging: false, lastX: 0, accumulated: 0 });

  // Précharge la séquence complète avant d'activer l'interaction.
  useEffect(() => {
    let cancelled = false;
    let count = 0;
    for (const src of frames) {
      const img = new window.Image();
      img.onload = img.onerror = () => {
        count++;
        if (!cancelled && count === frames.length) setLoaded(true);
      };
      img.src = src;
    }
    return () => {
      cancelled = true;
    };
  }, [frames]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !loaded) return;
    const pxPerFrame = Math.max(6, el.clientWidth / frames.length);

    const onDown = (e: PointerEvent) => {
      dragState.current = { dragging: true, lastX: e.clientX, accumulated: 0 };
      el.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      const s = dragState.current;
      if (!s.dragging) return;
      s.accumulated += e.clientX - s.lastX;
      s.lastX = e.clientX;
      const steps = Math.trunc(s.accumulated / pxPerFrame);
      if (steps !== 0) {
        s.accumulated -= steps * pxPerFrame;
        setIndex((i) => (i + steps + frames.length * 100) % frames.length);
      }
    };
    const onUp = () => {
      dragState.current.dragging = false;
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, [loaded, frames.length]);

  if (frames.length === 0) return null;

  return (
    <div>
      <div
        ref={containerRef}
        role="img"
        aria-label={`Vue à 360 degrés de ${vehicleName} — glisser pour faire tourner`}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft")
            setIndex((i) => (i - 1 + frames.length) % frames.length);
          if (e.key === "ArrowRight") setIndex((i) => (i + 1) % frames.length);
        }}
        className="relative aspect-[4/3] cursor-ew-resize touch-pan-y overflow-hidden border border-graphite-line bg-obsidian-soft select-none"
      >
        {/* Images empilées : seule la frame courante est visible (fluide) */}
        {frames.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            alt=""
            draggable={false}
            className={`absolute inset-0 h-full w-full object-cover ${
              i === index ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        {!loaded ? (
          <p className="absolute inset-0 flex items-center justify-center text-xs tracking-[0.25em] text-ivory-dim uppercase">
            Chargement de la vue 360°…
          </p>
        ) : null}
      </div>
      <p className="mt-3 flex items-center gap-2 text-xs tracking-[0.2em] text-ivory-dim uppercase">
        <RotateCcw className="h-3.5 w-3.5" aria-hidden />
        Glissez pour faire tourner le véhicule
      </p>
    </div>
  );
}
