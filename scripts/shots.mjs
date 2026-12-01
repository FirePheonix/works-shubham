// Captures project screenshots into ../assets as webp.
// Usage: node shots.mjs [id ...]   (no args = everything)
import puppeteer from "puppeteer-core";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "..", "assets");
const CHROME = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find(existsSync);

const LIVE = {
  tinyaws: "https://tiny-aws.vercel.app/",
  cognitive: "https://www.getcognitive.in",
  clawvio: "https://www.clawvio.site/",
  cronex: "https://cronex-cyan.vercel.app/",
  doom: "https://doom-gh-issues.shubhamz.dev/",
  sugarlabs: "https://www.sugarlabs.org/",
  spatial: "https://spacial-neuro-evolution.onrender.com/",
  geolatent: "https://geolatent.readthedocs.io/en/latest/",
  localstt: "https://blogs.shubhamz.dev/systems/how-i-ran-parakeet-stt-on-cpu",
};

const COVERS = {
  helios: { t: "helios", s: "Self-improving AI agent in Rust", a: ["#ff9a3c", "#ffd66b"], code: ["$ helios run \"fix the failing test\"", "→ planning", "→ tools: fs · shell · git", "✓ single binary, no Python runtime"] },
  docmcp: { t: "doc-mcpify", s: "Docs → MCP server in 3 lines", a: ["#6b5bff", "#b7a8ff"], code: ["$ npm i doc-mcpify", "", "→ parses md · mdx · ts · openapi", "✓ \"What are the Modal props?\""] },
  simcp: { t: "Self-Improving MCP", s: "MCP servers that learn, and prove it", a: ["#12b5a5", "#9df2d9"], code: ["$ simcp evolve", "→ watching agent tool calls", "→ drafting better descriptions", "✓ ships only when measured to help"] },
  cacti: { t: "Cacti Bridge", s: "Cross-ledger asset transfers", a: ["#2f6bff", "#79d0ff"], code: ["POST /transfers   ledger A → B", "  policy → lock → proof", "  verify → mint", "state: COMPLETED"] },
  zynthex: { t: "Zynthex", s: "AI automations for crypto payments", a: ["#ff4d8d", "#ffb36b"], code: ["trigger  invoice.paid  (USDC)", "  → verify on-chain", "  → notify · reconcile · log", "✓ auditable payment workflow"] },
  solana: { t: "Escrow Royale", s: "3D battle royale with SOL in escrow", a: ["#9945ff", "#14f195"], code: ["entry fee  → escrow program", "players    → React Three Fiber arena", "last alive → wins the pot", "✓ settled on Solana"] },
  hinglish: { t: "Interviewलो", s: "Practice job interviews with AI, in Hinglish", a: ["#ff7a59", "#ffc46b"], code: ["AI: Apne last project ke baare mein batao.", "You: Maine ek RAG pipeline banayi...", "AI: Nice. Retrieval kaise evaluate kiya?", "✓ feedback ready"] },
};

const W = 1440, H = 900, DPR = 1.5;
const save = async (buf, name) => {
  await sharp(buf).resize(2160).webp({ quality: 78 }).toFile(path.join(out, `${name}.webp`));
  await sharp(buf).resize(960).webp({ quality: 74 }).toFile(path.join(out, `${name}-th.webp`));
};

const coverHtml = (c) => `<!doctype html><html><head><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..700&family=Geist+Mono&display=swap" rel="stylesheet"><style>
*{margin:0;box-sizing:border-box}body{width:${W}px;height:${H}px;overflow:hidden;font-family:"Bricolage Grotesque",sans-serif;letter-spacing:-.04em;color:#141413;
background:radial-gradient(900px 700px at 8% 0,${c.a[0]},transparent 65%),radial-gradient(800px 650px at 100% 100%,${c.a[1]},transparent 65%),#f2efe8;display:flex;flex-direction:column;justify-content:space-between;padding:84px 96px}
h1{font-size:132px;font-weight:600;line-height:.9}p{font-size:34px;color:#3d3a34;margin-top:22px}
pre{align-self:flex-end;width:760px;padding:34px 38px;border-radius:28px;background:rgba(255,255,255,.66);border:1px solid rgba(255,255,255,.9);box-shadow:0 30px 70px -30px rgba(30,30,70,.35);backdrop-filter:blur(20px);font:400 24px/1.6 "Geist Mono",monospace;letter-spacing:0;color:#2b2b31;white-space:pre}
</style></head><body><div><h1>${c.t}</h1><p>${c.s}</p></div><pre>${c.code.join("\n")}</pre></body></html>`;

const only = process.argv.slice(2);
const want = (id) => !only.length || only.includes(id);

await mkdir(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, acceptInsecureCerts: true, args: ["--hide-scrollbars", "--mute-audio"] });
try {
  for (const [id, url] of Object.entries(LIVE)) {
    if (!want(id)) continue;
    const page = await browser.newPage();
    await page.setViewport({ width: W, height: H, deviceScaleFactor: DPR });
    try {
      await page.goto(url, { waitUntil: "networkidle2", timeout: 90000 });
    } catch (e) {
      console.warn(`${id}: ${e.message} (capturing anyway)`);
    }
    await new Promise((r) => setTimeout(r, 3500));
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    const stops = [0, H, H * 2, H * 3].filter((y, i) => i === 0 || y + H * 0.6 < total);
    for (let i = 0; i < stops.length; i++) {
      await page.evaluate((y) => window.scrollTo(0, y), stops[i]);
      await new Promise((r) => setTimeout(r, 1500));
      await save(await page.screenshot({ type: "png" }), `${id}-${i + 1}`);
    }
    console.log(`${id}: ${stops.length} shot(s)`);
    await page.close();
  }
  for (const [id, c] of Object.entries(COVERS)) {
    if (!want(id)) continue;
    const page = await browser.newPage();
    await page.setViewport({ width: W, height: H, deviceScaleFactor: DPR });
    await page.setContent(coverHtml(c), { waitUntil: "networkidle0" });
    await save(await page.screenshot({ type: "png" }), `${id}-1`);
    console.log(`${id}: cover`);
    await page.close();
  }
} finally {
  await browser.close();
}
