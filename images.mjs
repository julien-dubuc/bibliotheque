#!/usr/bin/env node
/*
  images.mjs — optimise les images du site (à lancer après avoir ajouté une couverture).

    npm install --no-save sharp   (une seule fois)
    node images.mjs
    node build.mjs

  Il génère :
    - covers/<id>.webp  : version légère de chaque couverture (≈ 4 fois plus petite que le JPG),
                          utilisée par le site ; le JPG reste pour les aperçus sur les réseaux sociaux
    - og-image.jpg      : image de partage compressée (à partir de og-image.png)
    - icon-192.png, icon-512.png, apple-touch-icon.png : icônes pour mobile (à partir de favicon.svg)
  Les fichiers déjà à jour ne sont pas recalculés.
*/
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

let sharp;
try { sharp = (await import("sharp")).default; }
catch { console.error("Il faut sharp : npm install --no-save sharp"); process.exit(1); }

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const p = (f) => path.join(ROOT, f);
const fresh = (src, out) => fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs;
const kb = (f) => Math.round(fs.statSync(f).size / 1024) + " Ko";

let n = 0;
for (const f of fs.readdirSync(p("covers")).filter((f) => f.endsWith(".jpg"))) {
  const src = p("covers/" + f), out = src.replace(/\.jpg$/, ".webp");
  if (fresh(src, out)) continue;
  await sharp(src).resize({ width: 400, height: 600, fit: "cover", withoutEnlargement: true })
    .webp({ quality: 80, effort: 6 }).toFile(out);
  n++;
}
// Supprime les .webp dont le .jpg a disparu
for (const f of fs.readdirSync(p("covers")).filter((f) => f.endsWith(".webp"))) {
  if (!fs.existsSync(p("covers/" + f.replace(/\.webp$/, ".jpg")))) fs.rmSync(p("covers/" + f));
}
console.log(`Couvertures WebP : ${n} générée(s)`);

if (fs.existsSync(p("og-image.png")) && !fresh(p("og-image.png"), p("og-image.jpg"))) {
  await sharp(p("og-image.png")).jpeg({ quality: 86, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(p("og-image.jpg"));
  console.log("og-image.jpg : " + kb(p("og-image.jpg")));
}

const svg = fs.readFileSync(p("favicon.svg"));
for (const [name, size] of [["icon-192.png", 192], ["icon-512.png", 512], ["apple-touch-icon.png", 180]]) {
  if (fresh(p("favicon.svg"), p(name))) continue;
  await sharp(svg, { density: 600 }).resize(size, size).png({ compressionLevel: 9 }).toFile(p(name));
}
console.log("Icônes : OK");
