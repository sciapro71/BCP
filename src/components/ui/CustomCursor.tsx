"use client";

import { useEffect, useRef } from "react";

/**
 * Curseur enrichi — uniquement sur les appareils à pointeur précis
 * (desktop). Ne remplace pas le curseur natif : il l'accompagne d'un halo
 * discret qui s'amplifie sur les éléments interactifs.
 */
export function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduced.matches) return;

    const el = ref.current;
    if (!el) return;

    let raf = 0;
    let x = -100;
    let y = -100;

    const render = () => {
      el.style.transform = `translate(${x}px, ${y}px)`;
      raf = 0;
    };

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      el.classList.add("is-visible");
      const interactive = (e.target as Element | null)?.closest(
        "a, button, [role='button'], input, select, textarea, label",
      );
      el.classList.toggle("is-interactive", Boolean(interactive));
      if (!raf) raf = requestAnimationFrame(render);
    };

    const onLeave = () => el.classList.remove("is-visible");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={ref} className="custom-cursor" aria-hidden="true" />;
}
