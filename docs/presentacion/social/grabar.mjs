// Graba video.html (vertical o 4:5) cuadro a cuadro y mezcla voz + música.
// Uso: node grabar.mjs vert|land
import { once } from "node:events";
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
import { unlinkSync } from "node:fs";
import { resolve } from "node:path";
const require = createRequire(import.meta.url);
const pw = require(process.env.PLAYWRIGHT_CORE || "/home/usuario/.npm/_npx/9b9809298fe40d2c/node_modules/playwright-core");
const fmt = process.argv[2] || "vert";
const [W, H] = fmt === "land" ? [1080, 1350] : [1080, 1920];
const DIR = resolve(".");
const FPS = 30;
const b = await pw.chromium.launch({ executablePath: "/usr/bin/chromium" });
const p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage();
await p.goto(`file://${DIR}/video.html?rec=1${fmt === "land" ? "&f=land" : ""}`);
// El reloj de la escena avanza solo cuando se ha capturado el cuadro anterior.
const { cues, total } = await p.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map(img => img.decode()));
  let time = 0, callbacks = [], timers = [];
  const starts = new WeakMap();
  performance.now = () => time;
  window.requestAnimationFrame = cb => callbacks.push(cb);
  window.setTimeout = (cb, delay = 0) => timers.push({ cb, at: time + delay });
  window.__frame = ms => {
    time = ms;
    const pending = callbacks;
    callbacks = [];
    for (const cb of pending) cb(ms);
    const due = timers.filter(t => t.at <= ms);
    timers = timers.filter(t => t.at > ms);
    for (const timer of due) timer.cb();
    // Incluye las transiciones CSS y las animaciones creadas con animate().
    for (const anim of document.getAnimations()) {
      if (!starts.has(anim)) {
        starts.set(anim, ms);
        anim.pause();
      }
      const end = anim.effect.getComputedTiming().endTime;
      anim.currentTime = Math.min(ms - starts.get(anim), end);
    }
  };
  window.__start();
  return { cues: window.__CUES, total: window.__TOTAL };
});
const raw = resolve(`raw-${process.pid}-${fmt}.mp4`);
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-vf", `scale=${W}:${H},format=yuv420p`, "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-r", String(FPS), raw], { stdio: ["pipe", "inherit", "inherit"] });
const cdp = await p.context().newCDPSession(p);
const frames = Math.ceil(total * FPS);
const closed = once(ff, "close");
try {
  for (let i = 0; i < frames; i++) {
    await p.evaluate(ms => window.__frame(ms), i * 1000 / FPS);
    const { data } = await cdp.send("Page.captureScreenshot", {
      format: "jpeg", quality: 96, optimizeForSpeed: true
    });
    if (!ff.stdin.write(Buffer.from(data, "base64"))) await once(ff.stdin, "drain");
    if (i % 150 === 0) console.log(fmt, i, "/", frames);
  }
} finally {
  ff.stdin.end();
  await b.close();
}
const [code] = await closed;
if (code !== 0) throw new Error("Falló la codificación de video: " + code);
// mezcla
const inputs = ["-i", raw, "-i", "musica.mp3"];
const f = ["[1:a]volume=0.55,afade=t=out:st=" + (total - 2.5).toFixed(2) + ":d=2.5[m]"];
const labels = ["[m]"];
cues.forEach((c, i) => { inputs.push("-i", `voz/${c.id}.mp3`); const ms = Math.round(c.t * 1000); f.push(`[${i + 2}:a]adelay=${ms}|${ms}[v${i}]`); labels.push(`[v${i}]`); });
// la voz agacha la música (sidechain suave)
f.push(`${labels.slice(1).join("")}amix=inputs=${cues.length}:normalize=0,apad=whole_dur=${total}[vo]`);
f.push(`[vo]asplit=2[vo1][vo2]`, `[m][vo2]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=400[md]`, `[vo1][md]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5[a]`);
const out = `Diip-${fmt === "land" ? "linkedin-4x5" : "reels-9x16"}.mp4`;
execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", f.join(";"), "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", String(total), "-movflags", "+faststart", out]);
unlinkSync(raw);
console.log(out, total.toFixed(1) + " s");
