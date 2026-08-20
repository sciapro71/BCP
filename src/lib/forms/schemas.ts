import { z } from "zod";

/** Schémas partagés client/serveur — la validation est identique des deux côtés. */

const identity = {
  name: z
    .string()
    .min(2, "Veuillez indiquer votre nom.")
    .max(120, "Nom trop long."),
  email: z.email("Adresse e-mail invalide."),
  phone: z
    .string()
    .min(6, "Veuillez indiquer un numéro de téléphone valide.")
    .max(20, "Numéro trop long.")
    .regex(/^[+0-9 ().-]+$/, "Numéro de téléphone invalide."),
};

export const contactSchema = z.object({
  name: identity.name,
  email: identity.email,
  phone: identity.phone.optional().or(z.literal("")),
  motif: z.enum(
    ["rendez-vous", "vehicule", "vente", "recherche", "autre"],
    "Veuillez choisir un motif.",
  ),
  vehicule: z.string().max(160).optional(),
  message: z
    .string()
    .min(10, "Quelques mots de plus nous aideront à vous répondre.")
    .max(4000, "Message trop long."),
  consent: z.literal(true, "Votre consentement est nécessaire pour vous répondre."),
});
export type ContactInput = z.infer<typeof contactSchema>;

export const sellSchema = z.object({
  // Étape 1 — identité
  name: identity.name,
  email: identity.email,
  phone: identity.phone,
  // Étape 2 — le véhicule
  make: z.string().min(1, "Veuillez indiquer la marque.").max(60),
  model: z.string().min(1, "Veuillez indiquer le modèle.").max(80),
  year: z.coerce
    .number("Année invalide.")
    .int()
    .min(1900, "Année invalide.")
    .max(2100, "Année invalide."),
  mileageKm: z.coerce
    .number("Kilométrage invalide.")
    .int()
    .nonnegative("Kilométrage invalide."),
  registration: z.string().max(20).optional().or(z.literal("")),
  // Étape 3 — état & attentes
  condition: z.enum(
    ["excellent", "tres-bon", "bon", "a-restaurer"],
    "Veuillez décrire l'état général.",
  ),
  serviceHistory: z.enum(
    ["complet", "partiel", "inconnu"],
    "Veuillez préciser l'historique d'entretien.",
  ),
  desiredPriceEur: z.coerce
    .number("Prix invalide.")
    .int()
    .positive("Prix invalide.")
    .optional(),
  description: z
    .string()
    .min(20, "Décrivez le véhicule en quelques phrases.")
    .max(6000, "Description trop longue."),
  /** Noms des photos jointes (le stockage des fichiers sera branché sur
   *  Supabase Storage — voir README, section Formulaires). */
  photoNames: z.array(z.string().max(255)).max(20).default([]),
  consent: z.literal(true, "Votre consentement est nécessaire pour étudier votre demande."),
});
export type SellInput = z.infer<typeof sellSchema>;

export const searchSchema = z.object({
  name: identity.name,
  email: identity.email,
  phone: identity.phone.optional().or(z.literal("")),
  makeModel: z
    .string()
    .min(2, "Indiquez la marque ou le modèle recherché.")
    .max(160),
  era: z.string().max(80).optional().or(z.literal("")),
  budget: z.string().max(80).optional().or(z.literal("")),
  maxMileageKm: z.coerce
    .number("Kilométrage invalide.")
    .int()
    .positive("Kilométrage invalide.")
    .optional(),
  configuration: z.string().max(1000).optional().or(z.literal("")),
  timeframe: z.enum(["des-que-possible", "trois-mois", "six-mois", "sans-urgence"], "Veuillez préciser votre délai."),
  consent: z.literal(true, "Votre consentement est nécessaire pour étudier votre demande."),
});
export type SearchInput = z.infer<typeof searchSchema>;

/** Réponse commune des routes API de formulaire. */
export type FormApiResponse =
  | { ok: true }
  | {
      ok: false;
      reason: "validation" | "email_not_configured" | "send_failed";
      fieldErrors?: Record<string, string>;
      message: string;
    };
