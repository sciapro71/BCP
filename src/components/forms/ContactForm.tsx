"use client";

import { useState } from "react";
import { contactSchema } from "@/lib/forms/schemas";
import {
  ConsentCheckbox,
  Field,
  SubmitButton,
  SubmitFeedback,
  useFormSubmit,
} from "./form-utils";

const motifs = [
  { value: "rendez-vous", label: "Prendre rendez-vous" },
  { value: "vehicule", label: "Informations sur un véhicule" },
  { value: "vente", label: "Vendre ou confier un véhicule" },
  { value: "recherche", label: "Recherche d'une automobile" },
  { value: "autre", label: "Autre demande" },
] as const;

export function ContactForm({
  defaultMotif,
  defaultVehicule,
}: {
  defaultMotif?: string;
  defaultVehicule?: string;
}) {
  const { state, submit } = useFormSubmit("/api/contact", contactSchema);
  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    motif: motifs.some((m) => m.value === defaultMotif)
      ? (defaultMotif as (typeof motifs)[number]["value"])
      : ("rendez-vous" as const),
    vehicule: defaultVehicule ?? "",
    message: "",
    consent: false,
  });

  const errors = state.status === "error" ? state.fieldErrors : {};

  if (state.status === "success") {
    return (
      <SubmitFeedback
        state={state}
        successTitle="Votre message a bien été envoyé."
        successText="La maison vous répondra dans les meilleurs délais."
      />
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void submit(values);
      }}
      className="space-y-6"
    >
      <div className="grid gap-6 md:grid-cols-2">
        <Field id="contact-nom" label="Nom" error={errors.name}>
          <input
            id="contact-nom"
            className="field-input"
            autoComplete="name"
            value={values.name}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "contact-nom-erreur" : undefined}
            onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
          />
        </Field>
        <Field id="contact-email" label="E-mail" error={errors.email}>
          <input
            id="contact-email"
            type="email"
            className="field-input"
            autoComplete="email"
            value={values.email}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "contact-email-erreur" : undefined}
            onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
          />
        </Field>
        <Field id="contact-tel" label="Téléphone" optional error={errors.phone}>
          <input
            id="contact-tel"
            type="tel"
            className="field-input"
            autoComplete="tel"
            value={values.phone}
            aria-invalid={errors.phone ? true : undefined}
            onChange={(e) => setValues((v) => ({ ...v, phone: e.target.value }))}
          />
        </Field>
        <Field id="contact-motif" label="Motif de la demande" error={errors.motif}>
          <select
            id="contact-motif"
            className="field-input"
            value={values.motif}
            onChange={(e) =>
              setValues((v) => ({
                ...v,
                motif: e.target.value as typeof v.motif,
              }))
            }
          >
            {motifs.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {values.motif === "vehicule" || values.vehicule ? (
        <Field id="contact-vehicule" label="Véhicule concerné" optional error={errors.vehicule}>
          <input
            id="contact-vehicule"
            className="field-input"
            value={values.vehicule}
            onChange={(e) => setValues((v) => ({ ...v, vehicule: e.target.value }))}
          />
        </Field>
      ) : null}

      <Field id="contact-message" label="Votre message" error={errors.message}>
        <textarea
          id="contact-message"
          rows={6}
          className="field-input resize-y"
          value={values.message}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "contact-message-erreur" : undefined}
          onChange={(e) => setValues((v) => ({ ...v, message: e.target.value }))}
        />
      </Field>

      <ConsentCheckbox
        id="contact-consent"
        checked={values.consent}
        onChange={(consent) => setValues((v) => ({ ...v, consent }))}
        error={errors.consent}
      />

      <SubmitFeedback
        state={state}
        successTitle=""
        successText=""
      />

      <SubmitButton state={state} label="Envoyer le message" />
    </form>
  );
}
