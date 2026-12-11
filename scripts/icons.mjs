// Genera favicon.ico, icon.svg y apple-icon.png (src/app) y los íconos del manifest (public)
// desde public/mascota/tato-color.svg. Uso, desde la raíz: node scripts/icons.mjs
// Previews opcionales de 16/32/48: node scripts/icons.mjs . <carpeta>
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp"; // viene con Next

// Cabeza de Tato a 16×16, dibujada pixel por pixel para la pestaña.
// K contorno, H pelo, B barba, F piel, W brillo del ojo, M boca, . fondo naranja.
const GRID = [
  "................",
  "....KK.KK.KK....",
  "...KHHKHHKHHK...",
  "..KHHHHHHHHHHK..",
  "..KHHHHHHHHHHK..",
  ".KHHFFFFFFFFHHK.",
  ".KHFFKWFFKWFFHK.",
  ".KHFFKKFFKKFFKFK",
  ".KKFFKKFFKKFFKFK",
  "..KFFFFKKFFFFKK.",
  "..KFFKKKKKKKFK..",
  "..KBFFFKKKKFBK..",
  "..KBBFFFKKFBBK..",
  "...KBBBBBBBBK...",
  "....KKBBBBKK....",
  "......KKKK......",
];

const COLORS = {
  K: "#0A0907",
  H: "#52392A",
  B: "#3C2E25",
  F: "#FCEEDB",
  W: "#FCEEDB",
  M: "#0A0907",
};

// Un rect por tramo horizontal del mismo color.
function pixelRects(scale = 1) {
  let out = "";
  GRID.forEach((row, y) => {
    let x = 0;
    while (x < 16) {
      const c = row[x];
      let w = 1;
      while (x + w < 16 && row[x + w] === c) w++;
      if (c !== ".")
        out += `<rect x="${x * scale}" y="${y * scale}" width="${w * scale}" height="${scale}" fill="${COLORS[c]}"/>`;
      x += w;
    }
  });
  return out;
}

const [root = ".", previews] = process.argv.slice(2);

const ORANGE = "#FF5A1F";
const src = readFileSync(join(root, "public/mascota/tato-color.svg"), "utf8");
// Contenido interno del SVG, sin la firma c2pa (metadata del archivo original).
const inner = src
  .replace(/^[\s\S]*?<svg[^>]*>/, "")
  .replace(/<\/svg>\s*$/, "")
  .replace(/<metadata>[\s\S]*?<\/metadata>/, "");

// Caja de la cabeza: recorte del PNG del mismo tamaño que el viewBox (1254).
const { info } = await sharp(join(root, "public/mascota/tato-color.png"))
  .trim()
  .toBuffer({ resolveWithObject: true });
const box = {
  x: -info.trimOffsetLeft,
  y: -info.trimOffsetTop,
  w: info.width,
  h: info.height,
};
const side = Math.max(box.w, box.h);
const cx = box.x + box.w / 2;
const cy = box.y + box.h / 2;

// pad: margen alrededor de la cabeza, en fracción del lado. radius: esquina, en fracción del lado.
// mode: "full" (cabeza entera), "px" (pixel art 16×16) o "auto" (la pixel cuando se dibuja a 24 px o menos).
const iconSvg = ({ pad, radius, mode = "full" }) => {
  const s = side / (1 - 2 * pad);
  const x0 = cx - s / 2;
  const y0 = cy - s / 2;
  const full = `<g class="full">${inner}</g>`;
  const px = `<g class="px" shape-rendering="crispEdges" transform="translate(${x0} ${y0}) scale(${s / 16})">${pixelRects()}</g>`;
  const style =
    "<style>.px{display:none}@media (max-width:24px){.full{display:none}.px{display:inline}}</style>";
  const body = mode === "full" ? full : mode === "px" ? px : style + full + px;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${s} ${s}"><rect x="${x0}" y="${y0}" width="${s}" height="${s}" rx="${s * radius}" fill="${ORANGE}"/>${body}</svg>`;
};

const png = (svg, size) =>
  sharp(Buffer.from(svg), { density: 72 * (size / 64) })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();

// ICO con entradas PNG (soportado desde Windows Vista y por todos los navegadores).
const ico = (pngs) => {
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(pngs.length, 4);
  let offset = head.length;
  pngs.forEach(({ size, buf }, i) => {
    const e = 6 + 16 * i;
    head.writeUInt8(size % 256, e);
    head.writeUInt8(size % 256, e + 1);
    head.writeUInt16LE(1, e + 4); // planos
    head.writeUInt16LE(32, e + 6); // bits por pixel
    head.writeUInt32LE(buf.length, e + 8);
    head.writeUInt32LE(offset, e + 12);
    offset += buf.length;
  });
  return Buffer.concat([head, ...pngs.map((p) => p.buf)]);
};

const app = join(root, "src/app");
const pub = join(root, "public");

// Íconos chicos (pestaña): cabeza lo más grande posible, esquina chica.
const small = iconSvg({ pad: 0.04, radius: 0.18 });
// Home screen / manifest: más aire, los sistemas recortan con su propia máscara.
const big = iconSvg({ pad: 0.08, radius: 0.22 });
// Apple: iOS redondea solo; va a sangre (sin esquinas propias).
const apple = iconSvg({ pad: 0.08, radius: 0 });

writeFileSync(
  join(app, "icon.svg"),
  iconSvg({ pad: 0.04, radius: 0.18, mode: "auto" }),
);
// A 16 px la pixel art: el dibujo entero queda en una mancha.
const tiny = iconSvg({ pad: 0, radius: 3 / 16, mode: "px" });
writeFileSync(join(app, "apple-icon.png"), await png(apple, 180));
writeFileSync(join(pub, "icon-192.png"), await png(big, 192));
writeFileSync(join(pub, "icon-512.png"), await png(big, 512));

const icoSizes = await Promise.all(
  [16, 32, 48].map(async (size) => ({
    size,
    buf: await png(size === 16 ? tiny : small, size),
  })),
);
writeFileSync(join(app, "favicon.ico"), ico(icoSizes));

if (previews) {
  mkdirSync(previews, { recursive: true });
  for (const { size, buf } of icoSizes)
    writeFileSync(join(previews, `favicon-${size}.png`), buf);
}
console.log({ box, side });
