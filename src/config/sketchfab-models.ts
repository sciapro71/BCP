/**
 * BMW M3 E30 du hero — intégrée via le Viewer API officiel de Sketchfab
 * (https://sketchfab.com/developers/viewer). Aucun fichier 3D n'est stocké
 * dans le dépôt : le modèle est servi par Sketchfab dans le navigateur du
 * visiteur, avec l'attribution obligatoire du lecteur.
 *
 * Les modèles sont essayés dans l'ordre : si l'initialisation de l'un
 * échoue, le suivant prend le relais. Tous sont publiés sous licence
 * CC Attribution (vérifiée) — voir /credits et THIRD_PARTY_ASSETS.md.
 *
 * NOTE : un quatrième modèle avait été proposé
 * (5fc8b5fe88f44df690d77a16997d4db7, « BMW M3 E30 19-something low poly »)
 * mais sa page et sa licence n'ont pas pu être vérifiées — il est donc
 * volontairement exclu, conformément à la règle « licence inconnue = refus ».
 */

export type SketchfabModel = {
  /** Identifiant du modèle sur Sketchfab. */
  uid: string;
  /** Titre exact du modèle sur Sketchfab. */
  title: string;
  /** Nom d'affichage de l'auteur ou de l'autrice. */
  author: string;
  /** Page du modèle (lien d'attribution). */
  url: string;
  /** Licence vérifiée. */
  license: string;
  licenseUrl: string;
};

export const SKETCHFAB_VIEWER_SCRIPT =
  "https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js";

export const E30_MODELS: readonly SketchfabModel[] = [
  {
    uid: "ac3c7013434e403e8faff87948caf422",
    title: "[FREE] BMW M3 E30",
    author: "Martin Trafas",
    url: "https://sketchfab.com/3d-models/free-bmw-m3-e30-ac3c7013434e403e8faff87948caf422",
    license: "CC Attribution 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  },
  {
    uid: "6d67d12a2abe4e119842f65e46fa2f67",
    title: "BMW M3 E30",
    author: "Artem P",
    url: "https://sketchfab.com/3d-models/bmw-m3-e30-6d67d12a2abe4e119842f65e46fa2f67",
    license: "CC Attribution 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  },
  {
    uid: "3f9a1520a68f4fcc933c5900794cd460",
    title: "LowPoly BMW E30 M3",
    author: "MrFreeman",
    url: "https://sketchfab.com/3d-models/lowpoly-bmw-e30-m3-3f9a1520a68f4fcc933c5900794cd460",
    license: "CC Attribution 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  },
] as const;
