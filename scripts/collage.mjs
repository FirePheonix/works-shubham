// Builds cover collages (<id>-cv.webp and -cv-th.webp) from images already in ../assets.
// Usage: node collage.mjs [id ...]   (no args = everything)
// Keep the ids in sync with the projects that have `cv:1` in js/main.js.
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.join(here, "..", "assets");

// First image gets the big tile when there are six; otherwise a 2x2 grid.
const PICKS = {
  tinyaws: { a: ["#e2732f", "#3a1c0c"], i: ["tinyaws-1", "tinyaws-3", "tinyaws-2", "tinyaws-4"] },
  sugarlabs: { a: ["#7fd3ff", "#1d7a4c"], i: ["sugarlabs-1", "sugarlabs-b1", "sugarlabs-b2", "sugarlabs-b5", "sugarlabs-3", "sugarlabs-2"] },
  vlabs: { a: ["#4937ef", "#9aa2ff"], i: ["vlabs-b1", "vlabs-b2", "vlabs-b3", "vlabs-b4", "vlabs-b5", "vlabs-b6"] },
  gemnar: { a: ["#ff7a1a", "#d9f24a"], i: ["gemnar-b1", "gemnar-b2", "gemnar-b3", "gemnar-b4", "gemnar-b5", "gemnar-b6"] },
  cognitive: { a: ["#a6f05a", "#3f8f3a"], i: ["cognitive-1", "cognitive-b1", "cognitive-b3", "cognitive-b5", "cognitive-b9", "cognitive-b6"] },
  cronex: { a: ["#e0457b", "#2ab3c9"], i: ["cronex-1", "cronex-b2", "cronex-3", "cronex-b1"] },
  clawvio: { a: ["#ff8a4c", "#ffc9a8"], i: ["clawvio-1", "clawvio-2", "clawvio-3", "clawvio-4"] },};

const W = 2160, H = 1350, PAD = 54, GAP = 22, RAD = 22;
const iw = W - PAD * 2, ih = H - PAD * 2;

const layout = (n) => {
  if (n >= 6) {
    const cw = (iw - GAP * 2) / 3, chh = (ih - GAP * 2) / 3, at = (c, r, cs = 1, rs = 1) => [PAD + c * (cw + GAP), PAD + r * (chh + GAP), cw * cs + GAP * (cs - 1), chh * rs + GAP * (rs - 1)];
    return [at(0, 0, 2, 2), at(2, 0), at(2, 1), at(0, 2), at(1, 2), at(2, 2)];
  }
  const cw = (iw - GAP) / 2, chh = (ih - GAP) / 2;
  return [0, 1, 2, 3].map((k) => [PAD + (k % 2) * (cw + GAP), PAD + Math.floor(k / 2) * (chh + GAP), cw, chh]);
};

const bg = (a) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<radialGradient id="g1" cx="8%" cy="0%" r="75%"><stop offset="0" stop-color="${a[0]}" stop-opacity=".85"/><stop offset="1" stop-color="${a[0]}" stop-opacity="0"/></radialGradient>
<radialGradient id="g2" cx="100%" cy="100%" r="70%"><stop offset="0" stop-color="${a[1]}" stop-opacity=".8"/><stop offset="1" stop-color="${a[1]}" stop-opacity="0"/></radialGradient></defs>
<rect width="100%" height="100%" fill="#f2efe8"/><rect width="100%" height="100%" fill="url(#g1)"/><rect width="100%" height="100%" fill="url(#g2)"/></svg>`);

const shadow = (w, h) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w + 80}" height="${h + 80}"><defs><filter id="f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="18"/></filter></defs><rect x="40" y="56" width="${w}" height="${h}" rx="${RAD}" fill="#1a1408" fill-opacity=".28" filter="url(#f)"/></svg>`);

const tile = async (name, w, h) => {
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${RAD}" fill="#fff"/></svg>`);
  const screen = !/-b\d+$/.test(name);
  return sharp(path.join(dir, `${name}.webp`))
    .resize(w, h, { fit: "cover", position: screen ? "top" : "attention" })
    .composite([{ input: mask, blend: "dest-in" }])
    .png()
    .toBuffer();
};

const only = process.argv.slice(2);
for (const [id, c] of Object.entries(PICKS)) {
  if (only.length && !only.includes(id)) continue;
  const boxes = layout(c.i.length).map((b) => b.map(Math.round));
  const layers = [];
  for (let k = 0; k < boxes.length; k++) {
    const [x, y, w, h] = boxes[k];
    layers.push({ input: shadow(w, h), left: x - 40, top: y - 40 });
    layers.push({ input: await tile(c.i[k], w, h), left: x, top: y });
  }
  const img = await sharp(bg(c.a)).composite(layers).png().toBuffer();
  await sharp(img).webp({ quality: 80 }).toFile(path.join(dir, `${id}-cv.webp`));
  await sharp(img).resize(960).webp({ quality: 76 }).toFile(path.join(dir, `${id}-cv-th.webp`));
  console.log(`${id}: ${boxes.length}-up collage`);
}
