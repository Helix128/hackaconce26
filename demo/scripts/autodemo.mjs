// Demo autoconducida de Diip con dirección de arte: recorre la plataforma real (tutor → TV → pausa → aviso)
// y la graba con intro, cortinillas, cursor, zoom de cámara y rótulos animados (todo inyectado en la página).
// Uso: DIIP_PIN=4242 npm run dev   (otra terminal)
//      DIIP_PIN=4242 node scripts/autodemo.mjs [--url http://localhost:3000] [--out ../docs/presentacion/demo] [--live]
// --live abre la ventana visible y no graba (para el escenario).
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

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

const W = 1920, H = 1080, FPS = 24;
const beat = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(OUT, { recursive: true });

const browser = await pw.chromium.launch({
  headless: !LIVE,
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: LIVE ? ["--start-maximized"] : [],
});
const ctx = await browser.newContext({ viewport: { width: W, height: H } });

// ---------- Capa de dirección de arte (se inyecta en cada navegación) ----------
await ctx.addInitScript(() => {
  const css = `
  #__fx{position:fixed;inset:0;pointer-events:none;z-index:2147483000;font-family:'DM Sans',var(--font-diip),Arial,sans-serif}
  #__fx .cur{position:absolute;left:0;top:0;width:34px;height:34px;transform:translate(-100px,-100px);transition:transform .55s cubic-bezier(.22,1,.36,1);filter:drop-shadow(0 6px 10px #0009)}
  #__fx .ring{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;border:4px solid #ffce35;animation:fxring .6s ease-out forwards}
  @keyframes fxring{to{transform:scale(4);opacity:0}}
  #__fx .cap{position:absolute;left:72px;bottom:64px;display:flex;align-items:center;gap:18px;padding:16px 30px 16px 16px;border-radius:999px;background:#030921eb;color:#fff;font-weight:700;font-size:30px;letter-spacing:-.02em;box-shadow:0 20px 50px #000a,0 0 0 2px #8398ee55;transform:translateY(140%);opacity:0;transition:transform .6s cubic-bezier(.22,1,.36,1),opacity .4s}
  #__fx .cap.on{transform:none;opacity:1}
  #__fx .cap b{display:grid;place-items:center;min-width:52px;height:52px;border-radius:50%;background:#ffce35;color:#101635;font-size:24px;font-weight:900}
  #__fx .wipe{position:absolute;inset:0;background:linear-gradient(115deg,#8398ee 0 33%,#ffce35 33% 66%,#030921 66%);background-size:300% 100%;transform:translateX(-105%);}
  #__fx .wipe.in{animation:fxin .55s cubic-bezier(.7,0,.3,1) forwards}
  #__fx .wipe.out{animation:fxout .6s cubic-bezier(.7,0,.3,1) forwards}
  @keyframes fxin{from{transform:translateX(-105%)}to{transform:translateX(0)}}
  @keyframes fxout{from{transform:translateX(0)}to{transform:translateX(105%)}}
  #__fx .card{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:26px;background:radial-gradient(1200px 700px at 70% 20%,#8398ee44,transparent 60%),#01061b;color:#fff;opacity:0;transition:opacity .5s}
  #__fx .card.on{opacity:1}
  #__fx .card .logo{font-size:200px;font-weight:900;letter-spacing:-.07em;line-height:.9;display:flex;align-items:center;gap:24px;animation:fxpop .9s cubic-bezier(.34,1.56,.64,1) both}
  #__fx .card .logo i{width:150px;height:150px;border-radius:46px;background:url(/art/dino.jpg) 60% 28%/300% no-repeat,#8398ee;box-shadow:0 0 0 8px #8398ee,0 30px 80px #000a;position:relative}
  #__fx .card .logo i::after{content:"";position:absolute;right:-16px;top:-16px;width:44px;height:44px;border-radius:50%;background:#ffce35}
  #__fx .card .tag{font-size:54px;font-weight:700;letter-spacing:-.03em;color:#c4ceea;animation:fxup .8s .35s cubic-bezier(.22,1,.36,1) both;text-align:center;max-width:1300px;line-height:1.15}
  #__fx .card .tag em{font-style:normal;color:#ffce35}
  #__fx .card .sub{font-size:30px;color:#a9b4dc;font-weight:600;animation:fxup .8s .7s cubic-bezier(.22,1,.36,1) both}
  #__fx .chap{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:10px;color:#fff;text-shadow:0 8px 40px #000}
  #__fx .chap small{font-size:30px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:#ffce35;animation:fxup .6s both}
  #__fx .chap span{font-size:110px;font-weight:900;letter-spacing:-.06em;animation:fxup .7s .12s cubic-bezier(.22,1,.36,1) both}
  @keyframes fxpop{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}
  @keyframes fxup{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
  html.__cam{transition:transform 1.1s cubic-bezier(.22,1,.36,1),transform-origin 0s;}
  #__fx .glow{position:absolute;border-radius:24px;box-shadow:0 0 0 6px #ffce35,0 0 60px 10px #ffce3577;animation:fxglow 1.6s ease-in-out infinite alternate;transition:all .5s cubic-bezier(.22,1,.36,1)}
  @keyframes fxglow{to{box-shadow:0 0 0 6px #ffce35,0 0 90px 24px #ffce3533}}
  `;
  const boot = () => {
    if (document.getElementById("__fx")) return;
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    const fx = document.createElement("div"); fx.id = "__fx";
    fx.innerHTML = `<svg class="cur" viewBox="0 0 24 24"><path d="M4 2l16 9-7 2-3 7z" fill="#fff" stroke="#030921" stroke-width="1.6" stroke-linejoin="round"/></svg><div class="cap"><b>1</b><span></span></div>`;
    document.body.appendChild(fx);
    const pos = (window.__fxPos ||= { x: 960, y: 900 });
    fx.querySelector(".cur").style.transform = `translate(${pos.x}px,${pos.y}px)`;
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  window.__fx = {
    move(x, y) { boot(); window.__fxPos = { x, y }; document.querySelector("#__fx .cur").style.transform = `translate(${x}px,${y}px)`; },
    ring(x, y) { const r = document.createElement("div"); r.className = "ring"; r.style.left = x + "px"; r.style.top = y + "px"; document.getElementById("__fx").appendChild(r); setTimeout(() => r.remove(), 700); },
    cap(n, t) { boot(); const c = document.querySelector("#__fx .cap"); c.classList.remove("on"); setTimeout(() => { c.querySelector("b").textContent = n; c.querySelector("span").textContent = t; c.classList.add("on"); }, t ? 180 : 0); if (!t) c.classList.remove("on"); },
    wipe(dir) { boot(); const w = document.createElement("div"); w.className = "wipe " + dir; document.getElementById("__fx").appendChild(w); setTimeout(() => { if (dir === "out") w.remove(); }, 700); },
    clearWipes() { document.querySelectorAll("#__fx .wipe").forEach((w) => w.remove()); },
    card(html, on = true) { boot(); let c = document.querySelector("#__fx .card"); if (!c) { c = document.createElement("div"); c.className = "card"; document.getElementById("__fx").appendChild(c); } if (html) c.innerHTML = html; requestAnimationFrame(() => c.classList.toggle("on", on)); },
    chap(k, t) { boot(); const c = document.createElement("div"); c.className = "chap"; c.innerHTML = `<small>${k}</small><span>${t}</span>`; document.getElementById("__fx").appendChild(c); setTimeout(() => c.remove(), 1500); },
    cam(x, y, s) { const h = document.documentElement; h.classList.add("__cam"); h.style.transformOrigin = `${x}px ${y}px`; h.style.transform = s === 1 ? "" : `scale(${s})`; },
    glow(r) { boot(); let g = document.querySelector("#__fx .glow"); if (!r) { g?.remove(); return; } if (!g) { g = document.createElement("div"); g.className = "glow"; document.getElementById("__fx").appendChild(g); } Object.assign(g.style, { left: r.x - 8 + "px", top: r.y - 8 + "px", width: r.w + 16 + "px", height: r.h + 16 + "px" }); },
  };
});

// ---------- Grabación: screencast CDP + ffmpeg del sistema ----------
let ff = null;
async function startRecording(page) {
  if (LIVE) return;
  const dest = resolve(OUT, "autodemo.mp4");
  ff = spawn(process.env.FFMPEG_PATH || "ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS),
    "-i", "-", "-vf", "scale=1920:1080,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-r", String(FPS), dest],
    { stdio: ["pipe", "inherit", "inherit"] });
  const cdp = await page.context().newCDPSession(page);
  let last = null;
  cdp.on("Page.screencastFrame", (f) => {
    last = Buffer.from(f.data, "base64");
    cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 88, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
  const timer = setInterval(() => { if (last && ff.stdin.writable) ff.stdin.write(last); }, 1000 / FPS);
  ff.stopRec = async () => { clearInterval(timer); await cdp.send("Page.stopScreencast").catch(() => {}); ff.stdin.end();
    await new Promise((r) => ff.on("close", r)); console.log(`Video: ${dest}`); };
}

// ---------- Voz en off: cada escena dura al menos lo que su frase ----------
const DUR = (() => { try { return JSON.parse(readFileSync(resolve(OUT, "voz/dur.json"), "utf8")); } catch { return {}; } })();
const cues = [];
let T_REC = 0;
let vozEnd = 0;
function voz(id) { const t = (Date.now() - T_REC) / 1000; cues.push({ id, t: +t.toFixed(2) }); vozEnd = Date.now() + ((DUR[id] ?? 0) * 1000) + 250; }
const waitVoz = async () => { const r = vozEnd - Date.now(); if (r > 0) await beat(r); };

// ---------- Primitivas de dirección ----------
let page;
const fx = (fn, ...a) => page.evaluate(([f, a]) => window.__fx?.[f]?.(...a), [fn, a]).catch(() => {});
const cap = (n, t) => fx("cap", String(n), t);
const center = async (loc) => { const b = await loc.first().boundingBox(); return b ? { x: b.x + b.width / 2, y: b.y + b.height / 2, b } : null; };
async function point(loc, hold = 500) {
  await loc.first().scrollIntoViewIfNeeded().catch(() => {});
  const c = await center(loc);
  if (c) { await fx("move", c.x, c.y); await beat(hold); }
  return c;
}
async function tap(loc, hold = 1200) {
  const c = await point(loc, 550);
  if (c) await fx("ring", c.x, c.y);
  await loc.first().click();
  await beat(hold);
}
async function zoomOn(loc, s = 1.35) { const c = await center(loc); if (c) await fx("cam", c.x, c.y, s); await beat(1100); }
const zoomOut = async () => { await fx("cam", 0, 0, 1); await beat(900); };
async function glowOn(loc) { const c = await center(loc); await fx("glow", c ? { x: c.b.x, y: c.b.y, w: c.b.width, h: c.b.height } : null); }
const glowOff = () => fx("glow", null);
async function typeSlow(loc, text, delay = 55) { await tap(loc, 300); await loc.pressSequentially(text, { delay }); }
async function go(url, chapK, chapT) {
  await fx("wipe", "in"); await beat(560);
  await page.goto(url);
  await page.waitForLoadState("domcontentloaded");
  await fx("wipe", "in"); await beat(60);
  if (chapT) { await fx("chap", chapK, chapT); }
  await beat(chapT ? 900 : 200);
  await fx("clearWipes"); await fx("wipe", "out"); await beat(650);
}
const soft = async (name, fn) => { try { await fn(); } catch (e) { console.error(`PASO FALLÓ: ${name}: ${String(e.message).split("\n")[0]}`); } };
const login = async () => {
  const pin = page.locator("#pin");
  if (await pin.isVisible({ timeout: 2500 }).catch(() => false)) {
    await point(pin, 300);
    await pin.pressSequentially(PIN, { delay: 140 });
    await tap(page.getByRole("button", { name: "Entrar" }), 300);
    await page.locator(".tt-row").first().waitFor({ timeout: 8000 });
  }
};
const exitGuide = () => fetch(`${BASE}/api/guide/exit`, { method: "POST" }).catch(() => {});

// ---------- Guion ----------
await exitGuide();
page = await ctx.newPage();
await page.goto(`${BASE}/tutor`);
await startRecording(page);
T_REC = Date.now();

// Intro
await fx("card", `<div class="logo"><i></i>diip</div><div class="tag">Mira la escena <em>antes</em> de elegir el capítulo.</div>`);
voz("intro");
await beat(2600); await waitVoz();
await fx("card", `<div class="tag" style="font-size:72px;color:#fff">«Papá, ¿puedo ver este?»</div><div class="sub">El capítulo dura 18 minutos. Tengo uno para responder.</div>`);
voz("pregunta");
await beat(2600); await waitVoz();
await fx("card", null, false);
await beat(600);

// 1 · Tutor entra
await cap(1, "Entro con mi PIN o con mi huella");
voz("login");
await soft("login", login);
await waitVoz();

await soft("criterio", async () => {
  await cap(2, "En mi casa evitamos las arañas");
  voz("criterio");
  const chip = page.locator(".tt-chip", { hasText: "En mi casa evitamos las arañas" });
  if (!(await chip.isVisible())) await tap(page.locator("summary", { hasText: "Criterio familiar" }), 200);
  if ((await chip.getAttribute("aria-pressed")) !== "true") await tap(chip, 1200); else { await point(chip, 1200); }
  await waitVoz();
});

await soft("marca", async () => {
  await tap(page.locator(".tt-row", { hasText: "Paseo de dinosaurios" }).first(), 800);
  const mark = page.locator(".tt-markcard").first();
  await cap(3, "Diip me lleva directo a la araña: segundo 9");
  voz("marca");
  await glowOn(mark); await beat(900); await glowOff();
  await tap(mark, 600);
  await zoomOn(page.locator(".tt-player"), 1.45);
  await beat(3200); await waitVoz();
  await zoomOut();
});

await soft("opiniones", async () => {
  await cap(4, "Dos personas ya la vieron: a una le dio risa, a otra miedo");
  voz("opiniones");
  const ops = page.locator(".tt-ops");
  await ops.scrollIntoViewIfNeeded();
  await zoomOn(ops, 1.3);
  await beat(2400); await waitVoz();
  await zoomOut();
});

const decide = async (rowText, name, hold = 1100) => {
  await tap(page.locator(".tt-row", { hasText: rowText }).first(), 700);
  const b = page.locator(".tt-decide-row").getByRole("button", { name, exact: true });
  if (await b.isEnabled().catch(() => false)) await tap(b, hold); else await beat(500);
};
await soft("decidir", async () => {
  await cap(5, "Mi hija elige entre lo que yo apruebo");
  voz("decidir");
  await decide("Paseo de dinosaurios", "Evitar");
  await decide("Huellas", "Permitir");
  await decide("Dibuja", "Permitir", 900);
  await waitVoz();
});

await soft("chat tutor", async () => {
  await cap(6, "Le pregunto a Dii qué puede ver sola");
  voz("chat");
  const inp = page.getByLabel("Pregunta para Dii");
  await typeSlow(inp, "¿Qué puede ver sola?", 55);
  await tap(page.locator(".tt-compose button"), 200);
  await page.locator(".tt-msg.dii:not(.tt-typing)").last().waitFor({ timeout: 7000 }).catch(() => {});
  await zoomOn(page.locator(".tt-chat"), 1.25);
  await beat(2600); await waitVoz();
  await zoomOut();
});

// 2 · TV
await go(`${BASE}/tv`, "En la tele", "Mi hija elige");
await soft("tv", async () => {
  await page.locator(".tile").first().waitFor({ timeout: 8000 });
  await cap(7, "Solo aparece lo que aprobé");
  voz("tv");
  await fx("move", 1200, 860);
  await page.keyboard.press("ArrowDown"); await beat(700);
  await page.keyboard.press("ArrowRight"); await beat(700);
  await page.keyboard.press("ArrowRight"); await beat(900);
  await waitVoz();
});

await soft("guía", async () => {
  await cap(8, "Le pide a Dii lo que quiere ver");
  voz("guia");
  await tap(page.getByRole("button", { name: /Habla con Dii/ }), 900);
  await typeSlow(page.getByLabel("Mensaje para Dii"), "quiero saber cómo caminaban los dinosaurios", 42);
  await tap(page.getByRole("button", { name: "Enviar" }), 200);
  await page.locator(".guide .pick").first().waitFor({ timeout: 7000 }).catch(() => {});
  await cap(9, "Dii recomienda solo entre lo aprobado");
  await zoomOn(page.locator(".guide .pick").first(), 1.3);
  await beat(2200); await waitVoz();
  await zoomOut();
});

await soft("exclusividad", async () => {
  await cap(10, "Y si escribe algo que preocupa…");
  voz("exclusividad");
  await typeSlow(page.getByLabel("Mensaje para Dii"), "eres mi único amigo, no quiero hablar con nadie más", 34);
  await tap(page.getByRole("button", { name: "Enviar" }), 200);
  await page.locator(".pause-card").waitFor({ timeout: 4000 });
  await cap(11, "Dii se detiene al instante y la invita a buscar compañía");
  voz("pausa");
  await zoomOn(page.locator(".pause-card"), 1.2);
  await beat(3000); await waitVoz();
  await zoomOut();
});

await soft("compañía", async () => {
  await cap(12, "Ella decide pedir compañía");
  voz("compania");
  await tap(page.getByRole("button", { name: "Quiero compañía" }), 1300);
  await tap(page.locator(".tv-dialog").getByRole("button", { name: "Confirmar" }), 1600);
});

// 3 · De vuelta al tutor
await go(`${BASE}/tutor`, "En mi teléfono", "Me llega el aviso");
await soft("aviso", async () => {
  await login();
  const av = page.locator(".tutor-ask--company").first();
  await av.waitFor({ timeout: 6000 });
  await cap(13, "Solo el aviso. Su conversación es suya");
  voz("aviso");
  await glowOn(av);
  await zoomOn(av, 1.35);
  await beat(3200); await waitVoz();
  await glowOff();
  await zoomOut();
});

// Cierre
await cap(0, "");
await fx("card", `<div class="logo"><i></i>diip</div><div class="tag">Yo reviso la escena. <em>Mi hija elige qué ver.</em></div><div class="sub">Con Claude Haiku 4.5 · Hackaconce 2026</div>`);
voz("cierre");
await beat(3600); await waitVoz(); await beat(600);
await exitGuide();

if (ff) await ff.stopRec();
writeFileSync(resolve(OUT, "cues.json"), JSON.stringify(cues, null, 1));
console.log("Marcas de voz:", cues.length);
await ctx.close();
await browser.close();
