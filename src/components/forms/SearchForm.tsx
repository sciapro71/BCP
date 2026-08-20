"use client";

import { useState } from "react";
import { searchSchema } from "@/lib/forms/schemas";
import {
  ConsentCheckbox,
  Field,
  SubmitButton,
  SubmitFeedback,
  useFormSubmit,
} from "./form-utils";

export function SearchForm() {
  const { state, submit } = useFormSubmit("/api/recherche", searchSchema);
  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    makeModel: "",
    era: "",
    budget: "",
    maxMileageKm: "",
    configuration: "",
    timeframe: "" as string,
    consent: false,
  });

  const set = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const errors = state.status === "error" ? state.fieldErrors : {};

  if (state.status === "success") {
    return (
      <SubmitFeedback
        state={state}
        successTitle="Votre recherche a bien été transmise."
        successText="La maison étudie votre demande et vous recontacte si une piste sérieuse se présente. Une recherche transmise ne constitue pas un engagement."
      />
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void submit({
          ...values,
          maxMileageKm: values.maxMileageKm === "" ? undefined : values.maxMileageKm,
        });
      }}
      className="space-y-6"
    >
      <Field
        id="rech-modele"
        label="Marque ou modèle recherché"
        error={errors.makeModel}
      >
        <input
          id="rech-modele"
          className="field-input"
          placeholder="Ex. : coupé sportif des années 90, cabriolet anglais…"
          value={values.makeModel}
          aria-invalid={errors.makeModel ? true : undefined}
          onChange={(e) => set("makeModel", e.target.value)}
        />
      </Field>

      <div className="grid gap-6 md:grid-cols-2">
        <Field id="rech-epoque" label="Époque" optional error={errors.era}>
          <input
            id="rech-epoque"
            className="field-input"
            placeholder="Ex. : 1985 – 1995"
            value={values.era}
            onChange={(e) => set("era", e.target.value)}
          />
        </Field>
        <Field id="rech-budget" label="Budget" optional error={errors.budget}>
          <input
            id="rech-budget"
            className="field-input"
            placeholder="Ex. : 40 000 – 60 000 €"
            value={values.budget}
            onChange={(e) => set("budget", e.target.value)}
          />
        </Field>
        <Field
          id="rech-km"
          label="Kilométrage maximal"
          optional
          error={errors.maxMileageKm}
        >
          <input
            id="rech-km"
            type="number"
            inputMode="numeric"
            min={0}
            className="field-input"
            placeholder="120 000"
            value={values.maxMileageKm}
            onChange={(e) => set("maxMileageKm", e.target.value)}
          />
        </Field>
        <Field id="rech-delai" label="Délai souhaité" error={errors.timeframe}>
          <select
            id="rech-delai"
            className="field-input"
            value={values.timeframe}
            aria-invalid={errors.timeframe ? true : undefined}
            onChange={(e) => set("timeframe", e.target.value)}
          >
            <option value="">Choisir…</option>
            <option value="des-que-possible">Dès que possible</option>
            <option value="trois-mois">Dans les 3 mois</option>
            <option value="six-mois">Dans les 6 mois</option>
            <option value="sans-urgence">Sans urgence</option>
          </select>
        </Field>
      </div>

      <Field
        id="rech-config"
        label="Configuration souhaitée"
        optional
        error={errors.configuration}
        hint="Teinte, sellerie, transmission, options importantes pour vous…"
      >
        <textarea
          id="rech-config"
          rows={4}
          className="field-input resize-y"
          value={values.configuration}
          onChange={(e) => set("configuration", e.target.value)}
        />
      </Field>

      <div className="grid gap-6 md:grid-cols-3">
        <Field id="rech-nom" label="Nom" error={errors.name}>
          <input
            id="rech-nom"
            className="field-input"
            autoComplete="name"
            value={values.name}
            aria-invalid={errors.name ? true : undefined}
            onChange={(e) => set("name", e.target.value)}
          />
        </Field>
        <Field id="rech-email" label="E-mail" error={errors.email}>
          <input
            id="rech-email"
            type="email"
            className="field-input"
            autoComplete="email"
            value={values.email}
            aria-invalid={errors.email ? true : undefined}
            onChange={(e) => set("email", e.target.value)}
          />
        </Field>
        <Field id="rech-tel" label="Téléphone" optional error={errors.phone}>
          <input
            id="rech-tel"
            type="tel"
            className="field-input"
            autoComplete="tel"
            value={values.phone}
            onChange={(e) => set("phone", e.target.value)}
          />
        </Field>
      </div>

      <ConsentCheckbox
        id="rech-consent"
        checked={values.consent}
        onChange={(consent) => set("consent", consent)}
        error={errors.consent}
      />

      <SubmitFeedback state={state} successTitle="" successText="" />

      <SubmitButton state={state} label="Transmettre ma recherche" />
    </form>
  );
}
