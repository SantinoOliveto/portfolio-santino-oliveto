// Separa public/mascota/tato-{color,mono}.svg en dos módulos generados:
// - mascot-base.ts: el dibujo #base (pesado). Solo lo importa el sprite (server), no entra al JS del cliente.
// - mascot-eyes.ts: clips, pupilas y párpados (livianos), que anima el componente.
// Uso: npm run mascot (correrlo si cambian los SVG).
import { readFileSync, writeFileSync } from "node:fs";

const OUT = "src/components/mascot";
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
  if (!m) throw new Error(`Falta ${name} en ${tag.slice(0, 80)}`);
  return m[1];
};
const num = (tag, name) => Number(attr(tag, name));
const one = (src, re, what) => {
  const m = src.match(re);
  if (!m) throw new Error(`No encontré ${what}`);
  return m;
};

// Redondea cada número a 1 decimal y lo escribe corto (".5", "-.5", "3"), respetando los separadores del path.
const roundPath = (d) =>
  d
    .replace(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi, (n) => {
      const r = Math.round(Number(n) * 10) / 10;
      return ` ${String(r === 0 ? 0 : r).replace(/^(-?)0\./, "$1.")}`;
    })
    .replace(/([a-z]) /gi, "$1")
    .replace(/,? (-)/g, "$1")
    .replace(/, /g, ",")
    .replace(/ /g, ",")
    .trim();
const check = roundPath(
  "M635,166c1.13,1.14,2.25,2.28-.58.6c.05,0,1e-3,4L1.04,-0.06",
);
if (check !== "M635,166c1.1,1.1,2.3,2.3-.6,.6c.1,0,0,4L1-.1")
  throw new Error(`roundPath roto: ${check}`);

const base = {};
const eyes = {};
for (const variant of ["color", "mono"]) {
  const svg = readFileSync(`public/mascota/tato-${variant}.svg`, "utf8");
  // 1 decimal alcanza: a 480 px (el tamaño máximo) una décima del viewBox es < 0.05 px, incluso sumando el desvío de los tramos relativos.
  base[variant] = one(svg, /<g id="base">([\s\S]*?)<\/g>/, "#base")[1]
    .trim()
    .replace(/ d="([^"]+)"/g, (_, d) => ` d="${roundPath(d)}"`);
  eyes[variant] = ["left", "right"].map((side) => {
    const clip = one(
      svg,
      new RegExp(`<clipPath id="eye-${side}-clip"><path d="([^"]+)"`),
      `clip ${side}`,
    )[1];
    const pupil = one(
      svg,
      new RegExp(`<g id="pupil-${side}"><path[^>]*>`),
      `pupil ${side}`,
    )[0];
    const lid = one(
      svg,
      new RegExp(`<rect id="lid-${side}"[^>]*>`),
      `lid ${side}`,
    )[0];
    const line = one(
      svg,
      new RegExp(`<rect id="lid-${side}-line"[^>]*>`),
      `line ${side}`,
    )[0];
    return {
      clip,
      pupil: { d: attr(pupil, "d"), fill: attr(pupil, "fill") },
      lid: {
        x: num(lid, "x"),
        y: num(lid, "y"),
        width: num(lid, "width"),
        full: num(lid, "data-full-height"),
        fill: attr(lid, "fill"),
      },
      line: {
        x: num(line, "x"),
        y: num(line, "y"),
        width: num(line, "width"),
        height: num(line, "height"),
        fill: attr(line, "fill"),
      },
    };
  });
}

const header =
  "// Generado por scripts/extract-mascot.mjs desde public/mascota. No editar a mano.\n";
writeFileSync(
  `${OUT}/mascot-base.ts`,
  `${header}export const MASCOT_BASE = ${JSON.stringify(base)} as const;\n`,
);
writeFileSync(
  `${OUT}/mascot-eyes.ts`,
  `${header}export const MASCOT_EYES = ${JSON.stringify(eyes)} as const;\n`,
);
console.log("mascot-base.ts y mascot-eyes.ts generados");
