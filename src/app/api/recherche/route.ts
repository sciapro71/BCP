import { searchSchema } from "@/lib/forms/schemas";
import { createFormHandler } from "@/lib/forms/route-helpers";

const timeframeLabels: Record<string, string> = {
  "des-que-possible": "Dès que possible",
  "trois-mois": "Dans les 3 mois",
  "six-mois": "Dans les 6 mois",
  "sans-urgence": "Sans urgence",
};

export const POST = createFormHandler({
  schema: searchSchema,
  subject: (d) => `[Site BCP] Recherche personnalisée — ${d.makeModel}`,
  replyTo: (d) => d.email,
  toLines: (d) => [
    ["Nom", d.name],
    ["E-mail", d.email],
    ["Téléphone", d.phone],
    ["Automobile recherchée", d.makeModel],
    ["Époque", d.era],
    ["Budget", d.budget],
    ["Kilométrage maximal", d.maxMileageKm ? `${d.maxMileageKm} km` : undefined],
    ["Configuration souhaitée", d.configuration],
    ["Délai", timeframeLabels[d.timeframe] ?? d.timeframe],
  ],
});
