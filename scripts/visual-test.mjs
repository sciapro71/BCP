/**
 * Vérification visuelle automatisée : captures des pages clés à plusieurs
 * viewports (iPhone 12/15 Pro Max, iPad, desktop). Usage :
 *   node scripts/visual-test.mjs [baseUrl] [outDir] [pages...]
 */
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";

const base = process.argv[2] ?? "http://localhost:3100";
const out = process.argv[3] ?? "shots";
const only = process.argv.slice(4);

const viewports = [
  { name: "390", width: 390, height: 844, mobile: true },
  { name: "430", width: 430, height: 932, mobile: true },
  { name: "768", width: 768, height: 1024, mobile: true },
  { name: "1440", width: 1440, height: 900, mobile: false },
];

const pages = [
  { path: "/", name: "accueil", waitFor3D: true },
  { path: "/collection", name: "collection" },
  { path: "/collection/demo-coupe-sportif-2007", name: "vehicule" },
  { path: "/vendre", name: "vendre" },
  { path: "/recherche-personnalisee", name: "recherche" },
  { path: "/la-maison", name: "maison" },
  { path: "/contact", name: "contact" },
  { path: "/credits", name: "credits" },
  { path: "/mentions-legales", name: "mentions" },
];

await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--use-gl=angle", "--enable-webgl", "--ignore-gpu-blocklist"],
});

for (const vp of viewports) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.mobile ? 2 : 1,
    isMobile: vp.mobile,
    hasTouch: vp.mobile,
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });

  for (const p of pages) {
    if (only.length && !only.includes(p.name)) continue;
    await page.goto(base + p.path, { waitUntil: "networkidle", timeout: 60000 });
    if (p.waitFor3D) {
      // Laisse la 3D se monter (requestIdleCallback + chargement GLB).
      await page.waitForTimeout(9000);
    } else {
      await page.waitForTimeout(800);
    }
    await page.screenshot({ path: `${out}/${p.name}-${vp.name}.png` });
  }
  if (errors.length) {
    console.log(`[${vp.name}] Erreurs console:`);
    for (const e of [...new Set(errors)]) console.log("  -", e.slice(0, 300));
  } else {
    console.log(`[${vp.name}] aucune erreur console`);
  }
  await ctx.close();
}

await browser.close();
console.log("Captures écrites dans", out);
