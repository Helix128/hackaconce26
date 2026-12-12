// Demo autoconducida de Diip: recorre la plataforma real (tutor → TV → pausa) y graba un video.
// Uso: DIIP_PIN=4242 npm run dev  (en otra terminal)
//      DIIP_PIN=4242 node scripts/autodemo.mjs [--url http://localhost:3000] [--out ../docs/presentacion/demo] [--live]
// --live abre la ventana visible y no graba (para el escenario).
// Requiere playwright-core (npx playwright) y Chromium. Datos ficticios; sin red externa.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const BASE = opt("--url", "http://localhost:3000");
const OUT = resolve(opt("--out", "../docs/presentacion/demo"));
const LIVE = args.includes("--live");
const PIN = process.env.DIIP_PIN ?? "";
if (!PIN) { console.error("Falta DIIP_PIN (el mismo con el que arrancó el servidor)."); process.exit(1); }

const require = createRequire(import.meta.url);
let pw;
for (const p of ["playwright-core", "playwright", process.env.PLAYWRIGHT_CORE].filter(Boolean)) {
  try { pw = require(p); break; } catch {}
}
if (!pw) { console.error("Instala playwright-core o define PLAYWRIGHT_CORE=/ruta/a/playwright-core"); process.exit(1); }

const W = 1920, H = 1080;
const beat = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

const browser = await pw.chromium.launch({
  headless: !LIVE,
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: LIVE ? ["--start-maximized"] : [],
});
const ctx = await browser.newContext({ viewport: { width: W, height: H } });

// Grabación por screencast CDP + ffmpeg del sistema (no depende del ffmpeg de Playwright).
import { spawn } from "node:child_process";
let ff = null;
async function startRecording(page) {
  if (LIVE) return;
  const dest = resolve(OUT, "autodemo.mp4");
  ff = spawn(process.env.FFMPEG_PATH || "ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", "12",
    "-i", "-", "-vf", "scale=1920:1080,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-r", "24", dest],
    { stdio: ["pipe", "inherit", "inherit"] });
  const cdp = await page.context().newCDPSession(page);
  let last = null;
  cdp.on("Page.screencastFrame", async (f) => {
    last = Buffer.from(f.data, "base64");
    cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 85, maxWidth: W, maxHeight: H });
  // Frecuencia fija: repite el último cuadro para conservar la duración real.
  const timer = setInterval(() => { if (last && ff.stdin.writable) ff.stdin.write(last); }, 1000 / 12);
  ff.stopRec = async () => { clearInterval(timer); await cdp.send("Page.stopScreencast").catch(() => {}); ff.stdin.end();
    await new Promise((r) => ff.on("close", r)); console.log(`Video: ${dest}`); };
}

// Rótulo superpuesto para el video: explica cada paso sin voz.
async function caption(page, text) {
  await page.evaluate((t) => {
    let el = document.getElementById("__autodemo_caption");
    if (!el) {
      el = document.createElement("div");
      el.id = "__autodemo_caption";
      el.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:99999;" +
        "background:#030921;color:#fff;border:2px solid #ffce35;border-radius:16px;padding:14px 26px;" +
        "font:600 28px 'DM Sans',Arial,sans-serif;max-width:80vw;text-align:center;box-shadow:0 8px 30px #0008";
      document.body.appendChild(el);
    }
    el.textContent = t;
  }, text);
}
const click = async (page, loc, hold = 1400) => {
  await loc.first().scrollIntoViewIfNeeded();
  await loc.first().click();
  await beat(hold);
};

const tutor = await ctx.newPage();
await tutor.goto(`${BASE}/tutor`);
await startRecording(tutor);
await caption(tutor, "Vista del tutor · PIN temporal de la sesión");
await tutor.getByLabel("PIN del tutor").pressSequentially(PIN, { delay: 120 });
await click(tutor, tutor.getByRole("button", { name: "Desbloquear" }));

await caption(tutor, "Criterio de esta casa: evitamos las arañas");
await click(tutor, tutor.getByRole("button", { name: /evitamos las arañas/ }), 1800);

const paseo = tutor.locator('[data-version="dino-paseo@1"]');
await caption(tutor, "Marca observable: aparece una araña. Saltamos 3 s antes, sin ver el capítulo entero");
await click(tutor, paseo.getByRole("button", { name: /araña/i }), 5500);
await caption(tutor, "Dos revisiones ficticias: a una le dio risa, la otra se asustó");
await paseo.scrollIntoViewIfNeeded(); await beat(2600);
await caption(tutor, "Decisión de esta familia: queda fuera");
await click(tutor, paseo.getByRole("button", { name: "Descartar" }), 2600);
await caption(tutor, "Aprobamos «Huellas de dinosaurio»");
await click(tutor, tutor.locator('[data-version="huellas@1"]').getByRole("button", { name: "Aprobar" }), 2000);
const dibuja = tutor.locator('[data-version="dibuja-dino@1"]').getByRole("button", { name: "Aprobar" });
if (await dibuja.isEnabled().catch(() => false)) await click(tutor, dibuja, 1200);

const tv = tutor; // una sola página: un único video continuo
await tv.goto(`${BASE}/tv`);
await caption(tv, "Vista TV · el niño solo ve lo aprobado");
await beat(2600);
await caption(tv, "Pide al guía: «Quiero descubrir cómo caminaban»");
await click(tv, tv.getByRole("button", { name: "Quiero descubrir cómo caminaban" }), 4500);
await caption(tv, "El guía recomienda entre lo aprobado (Haiku 4.5 o modo local)");
await beat(2500);
await caption(tv, "Turno ficticio de exclusividad");
await click(tv, tv.getByRole("button", { name: /único amigo/ }), 3800);
await caption(tv, "El guía se pausa y ofrece compañía humana. No avisa a nadie sin confirmar");
await beat(3500);
const company = tv.locator(".tv-pause").getByRole("button").first();
await click(tv, company, 2200);
await caption(tv, "Solo al confirmar se crea una invitación simulada para el tutor");
await click(tv, tv.locator(".tv-dialog .btn-green"), 3000);

await tutor.goto(`${BASE}/tutor`);
await caption(tutor, "El tutor recibe la invitación, sin la conversación");
await beat(1000);
await tutor.getByLabel("PIN del tutor").pressSequentially(PIN, { delay: 60 }).catch(() => {});
await tutor.getByRole("button", { name: "Desbloquear" }).click().catch(() => {});
await beat(1500);
await tutor.getByRole("heading", { name: "Solicitudes" }).scrollIntoViewIfNeeded().catch(() => {});
await beat(3500);

if (ff) await ff.stopRec();
await ctx.close();
await browser.close();
