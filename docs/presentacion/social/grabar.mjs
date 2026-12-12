// Graba video.html (vertical o 4:5) con screencast CDP y mezcla voz + música.
// Uso: node grabar.mjs vert|land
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
await p.waitForTimeout(800);
const raw = resolve(`raw-${process.pid}-${fmt}.mp4`);
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-vf", `scale=${W}:${H},format=yuv420p`, "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-r", String(FPS), raw], { stdio: ["pipe", "inherit", "inherit"] });
const cdp = await p.context().newCDPSession(p);
let last = null;
cdp.on("Page.screencastFrame", (f) => { last = Buffer.from(f.data, "base64"); cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {}); });
await cdp.send("Page.startScreencast", { format: "jpeg", quality: 90, maxWidth: W, maxHeight: H });
await p.waitForTimeout(300);
const start = performance.now();
let count = 0;
const timer = setInterval(() => {
  const target = Math.floor((performance.now() - start) * FPS / 1000);
  while (last && count < target && ff.stdin.writable) {
    ff.stdin.write(last);
    count++;
  }
}, 1000 / FPS);
await p.evaluate(() => window.__start());
const cues = await p.evaluate(() => window.__CUES);
const total = await p.evaluate(() => window.__TOTAL);
await p.waitForFunction(() => window.__DONE === true, null, { timeout: 120000 });
clearInterval(timer); await cdp.send("Page.stopScreencast"); ff.stdin.end(); await new Promise((r) => ff.on("close", r));
await b.close();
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
