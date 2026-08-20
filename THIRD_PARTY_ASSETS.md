# Ressources tierces — Bourgogne Cars Prestige

Inventaire des ressources externes utilisées par le site, avec leurs licences
et les modifications effectuées. Miroir public : page `/credits` du site.

## Modèle 3D

### « Car Concept » — véhicule du showroom 3D (`public/models/hero-car.glb`)

| Champ | Valeur |
| --- | --- |
| Titre | Car Concept |
| Auteur | Eric Chadwick (modèle et textures) |
| Copyright | © 2024 Darmstadt Graphics Group GmbH |
| URL d'origine | https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept |
| Fichier téléchargé | https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/CarConcept/glTF-Binary/CarConcept.glb |
| Licence | Creative Commons Attribution 4.0 International (CC BY 4.0) — usage commercial autorisé avec attribution |
| Modifications | Aucune sur le fichier. À l'exécution : recentrage/mise à l'échelle, changement de teinte du matériau « Paint 1 Carmine », animation du capot (`BodyHood`) sur son pivot d'origine. |
| Statut | **Modèle de développement provisoire.** À remplacer par le modèle définitif choisi par le client (ex. Aston Martin DB5 ou Mercedes 300 SL sous licence appropriée — vérifier que la licence Sketchfab autorise l'usage commercial avant tout téléchargement). |

Résultat de l'inspection du modèle (2026-08-20, `node scripts/inspect-glb.mjs`) :

- Extensions : clearcoat, transmission, iridescence, variants, emissive strength.
- Pièces réellement séparées avec pivots propres : portes G/D, capot
  (`BodyHood`), hayon, roues (4 groupes), rétroviseurs, essuie-glaces, pédalier.
- Matériaux de carrosserie : `Paint 1 Carmine` (teinte principale, clearcoat),
  `Paint 2 Carmine` (panneaux sombres) ; variantes Pearl/Graphite via
  `KHR_materials_variants` (non utilisées, la teinte est pilotée en direct).
- 14 textures (512–2048 px), ~150 k sommets, fichier de 11,8 Mo.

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

Next.js, React, three.js, @react-three/fiber, @react-three/drei, GSAP
(licence GreenSock standard « no charge »), lucide-react, zod, resend,
Tailwind CSS, sharp — voir `package.json`. Aucun asset distant n'est chargé à
l'exécution (environnement 3D procédural, polices auto-hébergées par
`next/font`).
