import { contactSchema } from "@/lib/forms/schemas";
import { createFormHandler } from "@/lib/forms/route-helpers";

const motifLabels: Record<string, string> = {
  "rendez-vous": "Demande de rendez-vous",
  vehicule: "Demande d'informations véhicule",
  vente: "Projet de vente",
  recherche: "Recherche d'automobile",
  autre: "Autre demande",
};

export const POST = createFormHandler({
  schema: contactSchema,
  subject: (d) => `[Site BCP] ${motifLabels[d.motif] ?? "Contact"} — ${d.name}`,
  replyTo: (d) => d.email,
  toLines: (d) => [
    ["Nom", d.name],
    ["E-mail", d.email],
    ["Téléphone", d.phone],
    ["Motif", motifLabels[d.motif] ?? d.motif],
    ["Véhicule concerné", d.vehicule],
    ["Message", d.message],
  ],
});
