/**
 * Mot-symbole typographique provisoire — aucun logo officiel n'a été fourni.
 * À remplacer par le logo définitif du client dès qu'il sera disponible
 * (voir TODO dans le README). Ne pas présenter comme le logo définitif.
 */
export function Wordmark({ large = false }: { large?: boolean }) {
  return (
    <span className={`flex items-center ${large ? "gap-4" : "gap-3"}`}>
      <Monogram className={large ? "h-12 w-12" : "h-9 w-9"} />
      <span className="flex flex-col leading-none">
        <span
          className={`font-display tracking-[0.08em] text-ivory ${
            large ? "text-2xl" : "text-[1.05rem]"
          }`}
        >
          Bourgogne Cars
        </span>
        <span
          className={`mt-1 font-sans font-semibold tracking-[0.42em] text-champagne uppercase ${
            large ? "text-sm" : "text-[0.6rem]"
          }`}
        >
          Prestige
        </span>
      </span>
    </span>
  );
}

/** Monogramme BCP sobre en SVG (provisoire, comme le mot-symbole). */
export function Monogram({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <rect
        x="1.5"
        y="1.5"
        width="45"
        height="45"
        fill="none"
        stroke="var(--champagne)"
        strokeWidth="1"
        opacity="0.8"
      />
      <rect
        x="5.5"
        y="5.5"
        width="37"
        height="37"
        fill="none"
        stroke="var(--champagne)"
        strokeWidth="0.5"
        opacity="0.35"
      />
      <text
        x="24"
        y="30.5"
        textAnchor="middle"
        fontFamily="var(--font-serif), Georgia, serif"
        fontSize="17"
        letterSpacing="1"
        fill="var(--ivory)"
      >
        BCP
      </text>
    </svg>
  );
}
