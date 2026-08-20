"use client";

import { useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import type { FormApiResponse } from "@/lib/forms/schemas";
import type { ZodType } from "zod";

export type SubmitState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success" }
  | { status: "error"; message: string; fieldErrors: Record<string, string> };

/**
 * Soumission commune : validation zod côté client, POST JSON, gestion honnête
 * des échecs (la saisie du visiteur reste à l'écran quoi qu'il arrive).
 */
export function useFormSubmit<T>(endpoint: string, schema: ZodType<T>) {
  const [state, setState] = useState<SubmitState>({ status: "idle" });

  const submit = async (raw: unknown): Promise<boolean> => {
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "_";
        if (!fieldErrors[key]) fieldErrors[key] = issue.message;
      }
      setState({
        status: "error",
        message: "Certains champs demandent votre attention.",
        fieldErrors,
      });
      return false;
    }

    setState({ status: "submitting" });
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = (await res.json()) as FormApiResponse;
      if (data.ok) {
        setState({ status: "success" });
        return true;
      }
      setState({
        status: "error",
        message: data.message,
        fieldErrors: "fieldErrors" in data ? (data.fieldErrors ?? {}) : {},
      });
      return false;
    } catch {
      setState({
        status: "error",
        message:
          "La connexion a échoué. Votre saisie est conservée à l'écran : merci de réessayer.",
        fieldErrors: {},
      });
      return false;
    }
  };

  return { state, submit, reset: () => setState({ status: "idle" }) };
}

export function Field({
  id,
  label,
  error,
  optional,
  children,
  hint,
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
        {optional ? (
          <span className="ml-2 font-normal tracking-normal text-ivory-dim/60 normal-case">
            (facultatif)
          </span>
        ) : null}
      </label>
      {children}
      {hint ? <p className="mt-1.5 text-xs text-ivory-dim/70">{hint}</p> : null}
      {error ? (
        <p className="field-error" id={`${id}-erreur`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ConsentCheckbox({
  id,
  checked,
  onChange,
  error,
}: {
  id: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  error?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-erreur` : undefined}
          className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--champagne)]"
        />
        <span className="text-xs leading-relaxed text-ivory-dim">
          J&apos;accepte que les informations saisies soient utilisées par
          Bourgogne Cars Prestige pour traiter ma demande et me recontacter.
          Elles ne sont transmises à aucun tiers. Voir la{" "}
          <a href="/confidentialite" className="underline underline-offset-2">
            politique de confidentialité
          </a>
          .
        </span>
      </label>
      {error ? (
        <p className="field-error" id={`${id}-erreur`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function SubmitFeedback({
  state,
  successTitle,
  successText,
}: {
  state: SubmitState;
  successTitle: string;
  successText: string;
}) {
  if (state.status === "success") {
    return (
      <div
        className="flex items-start gap-3 border border-champagne/40 bg-obsidian-soft px-5 py-4"
        role="status"
      >
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-champagne-bright" aria-hidden />
        <div>
          <p className="font-semibold text-ivory">{successTitle}</p>
          <p className="mt-1 text-sm text-ivory-dim">{successText}</p>
        </div>
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <div
        className="flex items-start gap-3 border border-bordeaux-bright/50 bg-obsidian-soft px-5 py-4"
        role="alert"
      >
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-bordeaux-bright" aria-hidden />
        <p className="text-sm leading-relaxed text-ivory-dim">{state.message}</p>
      </div>
    );
  }
  return null;
}

export function SubmitButton({
  state,
  label,
  className = "btn btn-primary",
}: {
  state: SubmitState;
  label: string;
  className?: string;
}) {
  const submitting = state.status === "submitting";
  return (
    <button type="submit" className={className} disabled={submitting}>
      {submitting ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          Envoi en cours…
        </>
      ) : (
        label
      )}
    </button>
  );
}
