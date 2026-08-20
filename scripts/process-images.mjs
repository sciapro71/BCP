/**
 * Traitement des images fournies par le client (captures d'écran iPhone).
 *
 * Sources (originaux conservés dans assets/originals/, jamais modifiés) :
 *  - facebook-photo-garage-2014.png  : capture Safari d'une photo Facebook publiée
 *    le 2 sept. 2014 — berline de prestige bleue, coupé rouge, sportive jaune et
 *    grand 4x4 noir devant le bâtiment du garage. On extrait uniquement la photo
 *    centrale (suppression des barres UI et bandes noires).
 *  - facebook-profil-cars-prestige.png : capture du profil Facebook — l'avatar rond
 *    contient une photo d'archives (sportive noire devant une rangée d'anciennes).
 *    On extrait le carré inscrit dans le cercle de l'avatar.
 *
 * Sorties : public/images/ (jpg maître pour next/image + webp/avif pré-générés)
 * Aucune reconstruction générative : recadrage, légère correction tonale et
 * netteté uniquement.
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const SRC = 'assets/originals';
const OUT = 'public/images';

/** Détecte les bandes noires horizontales pour isoler la photo centrale. */
async function findPhotoBounds(file) {
  const { data, info } = await sharp(file)
    .resize({ width: 100 })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const rows = [];
  for (let y = 0; y < info.height; y++) {
    let sum = 0;
    for (let x = 0; x < info.width; x++) sum += data[y * info.width + x];
    rows.push(sum / info.width);
  }
  // La photo est la plus longue plage contiguë de lignes non noires
  // située entre les deux grandes bandes noires (luminance > 12).
  const meta = await sharp(file).metadata();
  const scale = meta.height / info.height;
  let best = { start: 0, end: 0 };
  let start = null;
  for (let y = 0; y < rows.length; y++) {
    const bright = rows[y] > 12;
    if (bright && start === null) start = y;
    if ((!bright || y === rows.length - 1) && start !== null) {
      const end = y;
      if (end - start > best.end - best.start) best = { start, end };
      start = null;
    }
  }
  // Raffinage à pleine résolution sur les bords haut/bas (la première passe
  // basse résolution peut laisser quelques lignes sombres résiduelles).
  let top = Math.round(best.start * scale);
  let bottom = Math.round(best.end * scale);
  const { data: full, info: fi } = await sharp(file)
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const rowMean = (y) => {
    let s = 0;
    for (let x = 0; x < fi.width; x += 4) s += full[y * fi.width + x];
    return s / Math.ceil(fi.width / 4);
  };
  while (top < bottom && rowMean(top) < 20) top++;
  while (bottom > top && rowMean(bottom - 1) < 20) bottom--;
  return { top, bottom };
}

async function variants(pipeline, name, widths) {
  await mkdir(OUT, { recursive: true });
  const base = await pipeline.clone().toBuffer();
  const results = [];
  for (const w of widths) {
    const resized = sharp(base).resize({ width: w, withoutEnlargement: false });
    await resized.clone().jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(OUT, `${name}-${w}.jpg`));
    await resized.clone().webp({ quality: 80 }).toFile(path.join(OUT, `${name}-${w}.webp`));
    await resized.clone().avif({ quality: 55 }).toFile(path.join(OUT, `${name}-${w}.avif`));
    results.push(`${name}-${w}.{jpg,webp,avif}`);
  }
  return results;
}

// ---------------------------------------------------------------------------
// 1. Photo éditoriale du garage (2014)
// ---------------------------------------------------------------------------
{
  const file = `${SRC}/facebook-photo-garage-2014.png`;
  const { top, bottom } = await findPhotoBounds(file);
  // La zone lumineuse détectée peut inclure la barre d'état en haut de la
  // capture ; on s'assure de rester dans la photo (bandes de sécurité).
  console.log(`garage-2014 : photo détectée de y=${top} à y=${bottom}`);
  const meta = await sharp(file).metadata();
  let master = await sharp(file)
    .extract({ left: 0, top, width: meta.width, height: bottom - top })
    .modulate({ saturation: 1.07, brightness: 1.02 })
    .linear(1.05, -6) // léger regain de contraste sans écraser les ombres
    .sharpen({ sigma: 0.8 })
    .toBuffer();

  // Floutage des plaques d'immatriculation lisibles (coordonnées mesurées
  // dans le repère de la photo recadrée 1125 px de large).
  const plates = [
    { left: 396, top: 574, width: 130, height: 56 }, // berline bleue
    { left: 203, top: 412, width: 84, height: 36 }, // coupé rouge
    { left: 96, top: 380, width: 50, height: 30 }, // sportive jaune
    { left: 30, top: 488, width: 32, height: 26 }, // 4x4 noir
  ];
  const overlays = [];
  for (const r of plates) {
    const region = await sharp(master).extract(r).blur(9).toBuffer();
    overlays.push({ input: region, left: r.left, top: r.top });
  }
  master = await sharp(master).composite(overlays).toBuffer();
  const enhanced = sharp(master);

  const out = await variants(enhanced, 'heritage-garage-2014', [640, 960, 1125]);
  console.log('  →', out.join(', '));

  // Image Open Graph 1200x630 : recadrage sur les calandres.
  await sharp(await enhanced.clone().toBuffer())
    .resize({ width: 1200, height: 630, fit: 'cover', position: 'attention' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(`${OUT}/og-image.jpg`);
  console.log('  → og-image.jpg (1200x630)');
}

// ---------------------------------------------------------------------------
// 2. Avatar d'archives (sportive noire, rangée d'anciennes)
// ---------------------------------------------------------------------------
{
  const file = `${SRC}/facebook-profil-cars-prestige.png`;
  // Avatar circulaire mesuré sur la capture 1125x2436 :
  // centre ≈ (177, 492), rayon ≈ 133. Carré inscrit ≈ 188 px de côté.
  const r = 133;
  const side = Math.round(r * Math.SQRT2) - 4; // marge de sécurité
  const cx = 177;
  const cy = 492;
  const enhanced = sharp(file)
    .extract({
      left: Math.round(cx - side / 2),
      top: Math.round(cy - side / 2),
      width: side,
      height: side,
    })
    .resize({ width: 480, kernel: 'lanczos3' }) // léger agrandissement, pas de génération
    .modulate({ saturation: 1.05 })
    .linear(1.04, -4)
    .sharpen({ sigma: 0.6 });
  const out = await variants(enhanced, 'archive-lineup', [320, 480]);
  console.log('archive-lineup →', out.join(', '));
}

console.log('Terminé.');
