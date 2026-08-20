import { sellSchema } from "@/lib/forms/schemas";
import { createFormHandler } from "@/lib/forms/route-helpers";

const conditionLabels: Record<string, string> = {
  excellent: "Excellent",
  "tres-bon": "Très bon",
  bon: "Bon",
  "a-restaurer": "À restaurer",
};

const historyLabels: Record<string, string> = {
  complet: "Complet",
  partiel: "Partiel",
  inconnu: "Inconnu",
};

export const POST = createFormHandler({
  schema: sellSchema,
  subject: (d) => `[Site BCP] Proposition de vente — ${d.make} ${d.model} (${d.year})`,
  replyTo: (d) => d.email,
  toLines: (d) => [
    ["Nom", d.name],
    ["E-mail", d.email],
    ["Téléphone", d.phone],
    ["Marque", d.make],
    ["Modèle", d.model],
    ["Année", d.year],
    ["Kilométrage", `${d.mileageKm} km`],
    ["Immatriculation", d.registration],
    ["État général", conditionLabels[d.condition] ?? d.condition],
    ["Historique d'entretien", historyLabels[d.serviceHistory] ?? d.serviceHistory],
    ["Prix souhaité", d.desiredPriceEur ? `${d.desiredPriceEur} €` : undefined],
    ["Description", d.description],
    [
      "Photographies annoncées",
      d.photoNames.length > 0
        ? `${d.photoNames.length} fichier(s) : ${d.photoNames.join(", ")} (transfert de fichiers à activer — voir README)`
        : "Aucune",
    ],
  ],
});
