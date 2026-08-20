# Ressources tierces — Bourgogne Cars Prestige

Inventaire des ressources externes utilisées par le site, avec leurs licences
et les modifications effectuées. Miroir public : page `/credits` du site.

## Modèle 3D — BMW M3 E30 du hero (lecteur Sketchfab)

Aucun fichier 3D n'est stocké dans le dépôt : la voiture du hero est servie
par le **Viewer API officiel de Sketchfab**
(https://sketchfab.com/developers/viewer, script
`https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js`), avec
l'attribution obligatoire du lecteur conservée. Les modèles ci-dessous sont
essayés dans l'ordre (bascule automatique en cas d'échec) ; le crédit du
modèle réellement affiché apparaît sous la scène 3D et sur `/credits`.
Configuration : `src/config/sketchfab-models.ts`.

| Priorité | Titre | Auteur | URL | Licence | Modifications |
| --- | --- | --- | --- | --- | --- |
| 1 | [FREE] BMW M3 E30 | Martin Trafas | https://sketchfab.com/3d-models/free-bmw-m3-e30-ac3c7013434e403e8faff87948caf422 | CC Attribution 4.0 (vérifiée le 2026-08-20) | Aucune |
| 2 | BMW M3 E30 | Artem P | https://sketchfab.com/3d-models/bmw-m3-e30-6d67d12a2abe4e119842f65e46fa2f67 | CC Attribution 4.0 (vérifiée le 2026-08-20) | Aucune |
| 3 | LowPoly BMW E30 M3 | MrFreeman | https://sketchfab.com/3d-models/lowpoly-bmw-e30-m3-3f9a1520a68f4fcc933c5900794cd460 | CC Attribution 4.0 (vérifiée le 2026-08-20) | Aucune |

Un quatrième modèle proposé (`5fc8b5fe88f44df690d77a16997d4db7`) a été
**écarté** : sa page et sa licence n'ont pas pu être vérifiées
(règle : licence inconnue = refus).

Historique : jusqu'au 2026-08-20, le hero utilisait le modèle de
développement « Car Concept » (Khronos glTF Sample Assets, CC BY 4.0,
© 2024 Darmstadt Graphics Group GmbH, auteur Eric Chadwick), stocké dans
`public/models/hero-car.glb`. Ce fichier et le pipeline three.js associé ont
été retirés du site.

## Typographies (Google Fonts, via `next/font`)

| Fonte | Auteur | Licence |
| --- | --- | --- |
| Playfair Display | Claus Eggers Sørensen | SIL Open Font License 1.1 |
| Manrope | Mikhail Sharanda | SIL Open Font License 1.1 |

## Photographies

Toutes les photographies proviennent des archives du client (captures
d'écran fournies, 2014). Originaux conservés tels quels dans
`assets/originals/`. Traitements appliqués (voir `scripts/process-images.mjs`) :
recadrage de la photo utile (suppression des interfaces Safari/Facebook et
bandes noires), correction légère de contraste/netteté/colorimétrie,
floutage des plaques d'immatriculation, exports JPEG/WebP/AVIF.
Aucune reconstruction générative. © Bourgogne Cars Prestige.

## Bibliothèques

Next.js, React, lucide-react, zod, resend, Tailwind CSS, sharp — voir
`package.json`. Polices auto-hébergées par `next/font`. Seule ressource
distante chargée à l'exécution : le lecteur 3D Sketchfab du hero
(script officiel + contenu de l'iframe), soumis aux conditions
d'utilisation de Sketchfab.
