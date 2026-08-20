"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, X } from "lucide-react";
import { sellSchema } from "@/lib/forms/schemas";
import {
  ConsentCheckbox,
  Field,
  SubmitButton,
  SubmitFeedback,
  useFormSubmit,
} from "./form-utils";

/**
 * Formulaire de vente en trois étapes : identité → véhicule → état & photos.
 * Les fichiers sélectionnés sont listés et leur nom transmis avec la
 * demande ; le transfert des fichiers eux-mêmes sera activé avec Supabase
 * Storage (architecture prête — voir README, section Formulaires).
 */

const steps = ["Vous", "Le véhicule", "État & photos"] as const;

type Values = {
  name: string;
  email: string;
  phone: string;
  make: string;
  model: string;
  year: string;
  mileageKm: string;
  registration: string;
  condition: string;
  serviceHistory: string;
  desiredPriceEur: string;
  description: string;
  consent: boolean;
};

const stepFields: Array<Array<keyof Values>> = [
  ["name", "email", "phone"],
  ["make", "model", "year", "mileageKm", "registration"],
  ["condition", "serviceHistory", "desiredPriceEur", "description", "consent"],
];

export function SellForm() {
  const { state, submit } = useFormSubmit("/api/vendre", sellSchema);
  const [step, setStep] = useState(0);
  const [photos, setPhotos] = useState<File[]>([]);
  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [values, setValues] = useState<Values>({
    name: "",
    email: "",
    phone: "",
    make: "",
    model: "",
    year: "",
    mileageKm: "",
    registration: "",
    condition: "",
    serviceHistory: "",
    desiredPriceEur: "",
    description: "",
    consent: false,
  });

  const set = <K extends keyof Values>(key: K, value: Values[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const toPayload = () => ({
    ...values,
    year: values.year === "" ? undefined : values.year,
    mileageKm: values.mileageKm === "" ? undefined : values.mileageKm,
    desiredPriceEur:
      values.desiredPriceEur === "" ? undefined : values.desiredPriceEur,
    photoNames: photos.map((f) => f.name),
  });

  /** Valide uniquement les champs de l'étape courante avant d'avancer. */
  const validateStep = (index: number): boolean => {
    const parsed = sellSchema.safeParse(toPayload());
    if (parsed.success) {
      setStepErrors({});
      return true;
    }
    const fields = new Set<string>(stepFields[index]);
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".");
      if (fields.has(key) && !errors[key]) errors[key] = issue.message;
    }
    setStepErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const next = () => {
    if (validateStep(step)) setStep((s) => Math.min(s + 1, steps.length - 1));
  };

  const errors = {
    ...stepErrors,
    ...(state.status === "error" ? state.fieldErrors : {}),
  };

  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    setPhotos((prev) => [...prev, ...Array.from(files)].slice(0, 20));
  };

  if (state.status === "success") {
    return (
      <SubmitFeedback
        state={state}
        successTitle="Votre proposition a bien été transmise."
        successText="La maison l'étudie avec attention et vous recontacte personnellement. La transmission d'une demande ne constitue pas un engagement d'achat."
      />
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (step < steps.length - 1) {
          next();
          return;
        }
        void submit(toPayload());
      }}
      className="space-y-8"
    >
      {/* ── Progression ─────────────────────────────────────────────────── */}
      <ol className="flex items-center gap-2" aria-label="Progression du formulaire">
        {steps.map((label, i) => (
          <li key={label} className="flex flex-1 flex-col gap-2">
            <span
              aria-hidden
              className={`h-0.5 w-full ${i <= step ? "bg-champagne" : "bg-graphite-line"}`}
            />
            <span
              className={`text-[0.65rem] font-semibold tracking-[0.18em] uppercase ${
                i === step ? "text-champagne-bright" : "text-ivory-dim/70"
              }`}
              aria-current={i === step ? "step" : undefined}
            >
              {i + 1}. {label}
            </span>
          </li>
        ))}
      </ol>

      {/* ── Étape 1 : identité ──────────────────────────────────────────── */}
      {step === 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          <Field id="vente-nom" label="Nom" error={errors.name}>
            <input
              id="vente-nom"
              className="field-input"
              autoComplete="name"
              value={values.name}
              aria-invalid={errors.name ? true : undefined}
              onChange={(e) => set("name", e.target.value)}
            />
          </Field>
          <Field id="vente-tel" label="Téléphone" error={errors.phone}>
            <input
              id="vente-tel"
              type="tel"
              className="field-input"
              autoComplete="tel"
              value={values.phone}
              aria-invalid={errors.phone ? true : undefined}
              onChange={(e) => set("phone", e.target.value)}
            />
          </Field>
          <div className="md:col-span-2">
            <Field id="vente-email" label="E-mail" error={errors.email}>
              <input
                id="vente-email"
                type="email"
                className="field-input"
                autoComplete="email"
                value={values.email}
                aria-invalid={errors.email ? true : undefined}
                onChange={(e) => set("email", e.target.value)}
              />
            </Field>
          </div>
        </div>
      ) : null}

      {/* ── Étape 2 : le véhicule ───────────────────────────────────────── */}
      {step === 1 ? (
        <div className="grid gap-6 md:grid-cols-2">
          <Field id="vente-marque" label="Marque" error={errors.make}>
            <input
              id="vente-marque"
              className="field-input"
              value={values.make}
              aria-invalid={errors.make ? true : undefined}
              onChange={(e) => set("make", e.target.value)}
            />
          </Field>
          <Field id="vente-modele" label="Modèle" error={errors.model}>
            <input
              id="vente-modele"
              className="field-input"
              value={values.model}
              aria-invalid={errors.model ? true : undefined}
              onChange={(e) => set("model", e.target.value)}
            />
          </Field>
          <Field id="vente-annee" label="Année" error={errors.year}>
            <input
              id="vente-annee"
              type="number"
              inputMode="numeric"
              min={1900}
              max={2100}
              className="field-input"
              value={values.year}
              aria-invalid={errors.year ? true : undefined}
              onChange={(e) => set("year", e.target.value)}
            />
          </Field>
          <Field id="vente-km" label="Kilométrage (km)" error={errors.mileageKm}>
            <input
              id="vente-km"
              type="number"
              inputMode="numeric"
              min={0}
              className="field-input"
              value={values.mileageKm}
              aria-invalid={errors.mileageKm ? true : undefined}
              onChange={(e) => set("mileageKm", e.target.value)}
            />
          </Field>
          <div className="md:col-span-2">
            <Field
              id="vente-immat"
              label="Immatriculation"
              optional
              error={errors.registration}
              hint="Utile pour préparer l'étude du véhicule ; jamais publiée."
            >
              <input
                id="vente-immat"
                className="field-input"
                value={values.registration}
                onChange={(e) => set("registration", e.target.value)}
              />
            </Field>
          </div>
        </div>
      ) : null}

      {/* ── Étape 3 : état & photos ─────────────────────────────────────── */}
      {step === 2 ? (
        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Field id="vente-etat" label="État général" error={errors.condition}>
              <select
                id="vente-etat"
                className="field-input"
                value={values.condition}
                aria-invalid={errors.condition ? true : undefined}
                onChange={(e) => set("condition", e.target.value)}
              >
                <option value="">Choisir…</option>
                <option value="excellent">Excellent</option>
                <option value="tres-bon">Très bon</option>
                <option value="bon">Bon</option>
                <option value="a-restaurer">À restaurer</option>
              </select>
            </Field>
            <Field
              id="vente-historique"
              label="Historique d'entretien"
              error={errors.serviceHistory}
            >
              <select
                id="vente-historique"
                className="field-input"
                value={values.serviceHistory}
                aria-invalid={errors.serviceHistory ? true : undefined}
                onChange={(e) => set("serviceHistory", e.target.value)}
              >
                <option value="">Choisir…</option>
                <option value="complet">Complet</option>
                <option value="partiel">Partiel</option>
                <option value="inconnu">Inconnu</option>
              </select>
            </Field>
          </div>

          <Field
            id="vente-prix"
            label="Prix souhaité (€)"
            optional
            error={errors.desiredPriceEur}
          >
            <input
              id="vente-prix"
              type="number"
              inputMode="numeric"
              min={0}
              step={500}
              className="field-input"
              value={values.desiredPriceEur}
              onChange={(e) => set("desiredPriceEur", e.target.value)}
            />
          </Field>

          <Field
            id="vente-description"
            label="Description du véhicule"
            error={errors.description}
            hint="Configuration, options, travaux réalisés, points d'attention…"
          >
            <textarea
              id="vente-description"
              rows={6}
              className="field-input resize-y"
              value={values.description}
              aria-invalid={errors.description ? true : undefined}
              onChange={(e) => set("description", e.target.value)}
            />
          </Field>

          {/* Photographies */}
          <div>
            <span className="field-label">Photographies</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              id="vente-photos"
              onChange={(e) => addPhotos(e.target.files)}
            />
            <label
              htmlFor="vente-photos"
              className="flex min-h-[96px] cursor-pointer flex-col items-center justify-center gap-2 border border-dashed border-graphite-line bg-obsidian-soft px-6 py-6 text-center transition-colors hover:border-champagne/60"
            >
              <ImagePlus className="h-6 w-6 text-champagne" aria-hidden />
              <span className="text-sm text-ivory-dim">
                Ajouter des photographies (extérieur, intérieur, documents)
              </span>
            </label>
            {photos.length > 0 ? (
              <ul className="mt-3 space-y-2">
                {photos.map((f, i) => (
                  <li
                    key={`${f.name}-${i}`}
                    className="flex items-center justify-between gap-3 border border-graphite-line px-4 py-2 text-xs text-ivory-dim"
                  >
                    <span className="truncate">{f.name}</span>
                    <button
                      type="button"
                      aria-label={`Retirer ${f.name}`}
                      onClick={() => setPhotos((p) => p.filter((_, j) => j !== i))}
                      className="p-1 text-ivory-dim hover:text-bordeaux-bright"
                    >
                      <X className="h-4 w-4" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="mt-2 text-xs text-ivory-dim/70">
              Les noms de fichiers accompagnent votre demande ; si besoin, les
              photographies vous seront demandées par retour d&apos;e-mail.
            </p>
          </div>

          <ConsentCheckbox
            id="vente-consent"
            checked={values.consent}
            onChange={(consent) => set("consent", consent)}
            error={errors.consent}
          />
        </div>
      ) : null}

      <SubmitFeedback state={state} successTitle="" successText="" />

      {/* ── Navigation ──────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {step > 0 ? (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Précédent
          </button>
        ) : (
          <span />
        )}
        {step < steps.length - 1 ? (
          <button type="button" className="btn btn-primary" onClick={next}>
            Continuer
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
        ) : (
          <SubmitButton state={state} label="Transmettre ma proposition" />
        )}
      </div>

      <p className="text-xs leading-relaxed text-ivory-dim/70">
        Chaque proposition est étudiée individuellement ; la transmission de ce
        formulaire ne constitue ni une offre d&apos;achat ni un engagement de la
        part de Bourgogne Cars Prestige.
      </p>
    </form>
  );
}
