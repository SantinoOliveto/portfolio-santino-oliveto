// Optimiza las capturas crudas (scripts/.shots-raw) a public/trabajos/<slug>/<n>-<ancho>.{avif,webp}.
// GitHub Pages no optimiza imágenes (spec §9): se hace acá, una vez. Uso: npm run shots
// Cards de desktop 16:10 (<n>-<ancho>); la captura mobile va centrada sobre grafito para mantener el formato.
// Cards verticales de mobile 390:844 (m<n>-<ancho>), desde <slug>-m<n>.png.
import { mkdirSync, readdirSync } from "node:fs";
import sharp from "sharp";

const RAW = "scripts/.shots-raw";
const WIDTHS = [1280, 800]; // card desktop en 2x (hasta 640 px) y en 1x/pantallas chicas
const PORTRAIT = [720, 480]; // card vertical de mobile: ~320 px de ancho en 2x y 1.5x
const GRAPHITE = "#1A1816";

const files = readdirSync(RAW).filter((f) => f.endsWith(".png"));
if (!files.length) throw new Error(`No hay capturas en ${RAW}: correr antes scripts/capture-projects.js`);

for (const file of files) {
  const [, slug, part] = file.match(/^(.+)-(\d|mobile|m\d)\.png$/) ?? [];
  if (!slug) throw new Error(`Nombre inesperado: ${file}`);
  if (part.startsWith("m") && part !== "mobile") {
    mkdirSync(`public/trabajos/${slug}`, { recursive: true });
    for (const w of PORTRAIT) {
      const img = sharp(`${RAW}/${file}`).resize(w, Math.round((w * 844) / 390), { fit: "cover", position: "top" });
      const base = `public/trabajos/${slug}/${part}-${w}`;
      await img.clone().avif({ quality: 55, effort: 6 }).toFile(`${base}.avif`);
      await img.clone().webp({ quality: 78 }).toFile(`${base}.webp`);
    }
    console.log(`${slug} ${part} listo`);
    continue;
  }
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
