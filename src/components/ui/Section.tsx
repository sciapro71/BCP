import type { ReactNode } from "react";

export function Section({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`px-5 py-20 md:px-8 md:py-28 ${className}`}>
      <div className="mx-auto max-w-7xl">{children}</div>
    </section>
  );
}

/** Séparateur inspiré des instruments de bord. */
export function GaugeDivider() {
  return (
    <div className="mx-auto max-w-7xl px-5 md:px-8" aria-hidden="true">
      <div className="gauge-divider">
        <span className="tick" />
      </div>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "left",
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
}) {
  return (
    <header className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="font-display text-balance mt-4 text-3xl leading-tight md:text-5xl">
        {title}
      </h2>
      {intro ? (
        <p className="mt-5 text-base leading-relaxed text-ivory-dim md:text-lg">{intro}</p>
      ) : null}
    </header>
  );
}
