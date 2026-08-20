"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { VehicleImage } from "@/lib/vehicles/schema";
import { Monogram } from "@/components/ui/Wordmark";

/**
 * Galerie de fiche véhicule : visionneuse inline + mode plein écran.
 * Affiche un état vide élégant tant que les photographies ne sont pas
 * fournies.
 */
export function VehicleGallery({
  images,
  vehicleName,
}: {
  images: VehicleImage[];
  vehicleName: string;
}) {
  const [index, setIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  const prev = useCallback(
    () => setIndex((i) => (i - 1 + images.length) % images.length),
    [images.length],
  );
  const next = useCallback(
    () => setIndex((i) => (i + 1) % images.length),
    [images.length],
  );

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [fullscreen, prev, next]);

  if (images.length === 0) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center border border-graphite-line bg-gradient-to-b from-graphite to-obsidian-soft">
        <div className="text-center">
          <Monogram className="mx-auto h-16 w-16 opacity-40" />
          <p className="mt-4 text-xs tracking-[0.25em] text-ivory-dim/70 uppercase">
            Photographies à venir
          </p>
        </div>
      </div>
    );
  }

  const current = images[index];

  return (
    <>
      <figure className="group relative aspect-[4/3] overflow-hidden border border-graphite-line bg-obsidian-soft">
        <Image
          key={current.src}
          src={current.src}
          alt={current.alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-cover"
        />
        <button
          type="button"
          onClick={() => setFullscreen(true)}
          aria-label="Voir la photographie en plein écran"
          className="absolute top-3 right-3 flex h-11 w-11 items-center justify-center bg-obsidian/70 text-ivory backdrop-blur-sm transition-colors hover:text-champagne-bright"
        >
          <Expand className="h-5 w-5" aria-hidden />
        </button>
        {images.length > 1 ? (
          <GalleryArrows onPrev={prev} onNext={next} />
        ) : null}
        <figcaption className="sr-only">{current.alt}</figcaption>
      </figure>

      {images.length > 1 ? (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Miniatures">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Photographie ${i + 1} sur ${images.length}`}
              onClick={() => setIndex(i)}
              className={`relative h-16 w-24 shrink-0 overflow-hidden border transition-opacity ${
                i === index
                  ? "border-champagne opacity-100"
                  : "border-graphite-line opacity-55 hover:opacity-90"
              }`}
            >
              <Image src={img.src} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      ) : null}

      {/* ── Plein écran ─────────────────────────────────────────────────── */}
      {fullscreen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Galerie ${vehicleName} — plein écran`}
          className="fixed inset-0 z-100 flex items-center justify-center bg-obsidian/97 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setFullscreen(false)}
            aria-label="Fermer le plein écran"
            className="absolute top-5 right-5 flex h-12 w-12 items-center justify-center text-ivory hover:text-champagne-bright"
          >
            <X className="h-6 w-6" aria-hidden />
          </button>
          <div className="relative h-[80svh] w-[92vw]">
            <Image
              key={current.src}
              src={current.src}
              alt={current.alt}
              fill
              sizes="92vw"
              className="object-contain"
            />
          </div>
          {images.length > 1 ? (
            <GalleryArrows onPrev={prev} onNext={next} />
          ) : null}
          <p className="absolute bottom-6 text-xs tracking-[0.25em] text-ivory-dim uppercase">
            {index + 1} / {images.length}
          </p>
        </div>
      ) : null}
    </>
  );
}

function GalleryArrows({ onPrev, onNext }: { onPrev: () => void; onNext: () => void }) {
  return (
    <>
      <button
        type="button"
        onClick={onPrev}
        aria-label="Photographie précédente"
        className="absolute top-1/2 left-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-obsidian/70 text-ivory backdrop-blur-sm transition-colors hover:text-champagne-bright"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden />
      </button>
      <button
        type="button"
        onClick={onNext}
        aria-label="Photographie suivante"
        className="absolute top-1/2 right-3 flex h-11 w-11 -translate-y-1/2 items-center justify-center bg-obsidian/70 text-ivory backdrop-blur-sm transition-colors hover:text-champagne-bright"
      >
        <ChevronRight className="h-5 w-5" aria-hidden />
      </button>
    </>
  );
}
