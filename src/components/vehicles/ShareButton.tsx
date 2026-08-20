"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

/** Partage de la fiche : API native si disponible, sinon copie du lien. */
export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Partage annulé par l'utilisateur : aucun traitement nécessaire.
    }
  };

  return (
    <button type="button" onClick={share} className="btn btn-outline">
      {copied ? (
        <>
          <Check className="h-4 w-4" aria-hidden /> Lien copié
        </>
      ) : (
        <>
          <Share2 className="h-4 w-4" aria-hidden /> Partager la fiche
        </>
      )}
    </button>
  );
}
