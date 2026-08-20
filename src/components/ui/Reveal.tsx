"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Révélation au scroll par IntersectionObserver : ajoute la classe
 * `is-revealed` qui déclenche les transitions CSS (.reveal-line,
 * .reveal-fade). Respecte prefers-reduced-motion (géré en CSS).
 */
export function Reveal({
  children,
  as: Tag = "div",
  className = "",
  threshold = 0.2,
}: {
  children: ReactNode;
  as?: "div" | "section" | "header" | "span" | "p";
  className?: string;
  threshold?: number;
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Arme la révélation uniquement quand le JS est présent : sans lui, le
    // contenu reste simplement visible.
    el.classList.add("reveal-armed");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add("is-revealed");
            io.disconnect();
          }
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      el.classList.remove("reveal-armed");
    };
  }, [threshold]);

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={className}>
      {children}
    </Tag>
  );
}

/** Titre révélé ligne par ligne sous masque. */
export function RevealTitle({
  lines,
  className = "",
  as: Tag = "h2",
}: {
  lines: string[];
  className?: string;
  as?: "h1" | "h2" | "h3";
}) {
  return (
    <Reveal>
      <Tag className={className}>
        {lines.map((line) => (
          <span key={line} className="reveal-mask">
            <span className="reveal-line">{line}</span>
          </span>
        ))}
      </Tag>
    </Reveal>
  );
}
