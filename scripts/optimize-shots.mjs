// Optimiza las capturas crudas (scripts/.shots-raw) a public/trabajos/<slug>/<n>-<ancho>.{avif,webp}.
// GitHub Pages no optimiza imágenes (spec §9): se hace acá, una vez. Uso: npm run shots
// Todas las cards son 16:10; la captura mobile va centrada sobre grafito para mantener el formato.
import { mkdirSync, readdirSync } from "node:fs";
import sharp from "sharp";

const RAW = "scripts/.shots-raw";
const WIDTHS = [1280, 800]; // 1280: textura WebGL y card desktop en 2x; 800: card mobile en 2x
const GRAPHITE = "#1A1816";

const files = readdirSync(RAW).filter((f) => f.endsWith(".png"));
if (!files.length) throw new Error(`No hay capturas en ${RAW}: correr antes scripts/capture-projects.js`);

for (const file of files) {
  const [, slug, part] = file.match(/^(.+)-(\d|mobile)\.png$/) ?? [];
  if (!slug) throw new Error(`Nombre inesperado: ${file}`);
  const n = part === "mobile" ? 5 : Number(part);
  mkdirSync(`public/trabajos/${slug}`, { recursive: true });

  for (const w of WIDTHS) {
    const h = Math.round((w * 10) / 16);
    let img;
    if (part === "mobile") {
      const phone = await sharp(`${RAW}/${file}`).resize({ height: Math.round(h * 0.9) }).toBuffer();
      img = sharp({ create: { width: w, height: h, channels: 3, background: GRAPHITE } }).composite([
        { input: phone, gravity: "center" },
      ]);
      img = sharp(await img.png().toBuffer());
    } else {
      img = sharp(`${RAW}/${file}`).resize(w, h, { fit: "cover", position: "top" });
    }
    const base = `public/trabajos/${slug}/${n}-${w}`;
    await img.clone().avif({ quality: 55, effort: 6 }).toFile(`${base}.avif`);
    await img.clone().webp({ quality: 78 }).toFile(`${base}.webp`);
  }
  console.log(`${slug} ${n} listo`);
}
