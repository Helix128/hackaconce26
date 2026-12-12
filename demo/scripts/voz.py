#!/usr/bin/env python3
"""Genera la voz en off (edge-tts) y la mezcla con el video según las marcas de autodemo.

Uso:
  python3 scripts/voz.py tts  OUT_DIR          # genera OUT_DIR/voz/<id>.mp3 y voz/dur.json
  python3 scripts/voz.py mix  OUT_DIR          # usa OUT_DIR/autodemo.mp4 + cues.json -> autodemo-voz.mp4
Requiere: edge-tts (pip install --user edge-tts) y ffmpeg.
"""
import asyncio, json, subprocess, sys
from pathlib import Path

HERE = Path(__file__).parent
CFG = json.loads((HERE / "voz.json").read_text())


def dur(p: Path) -> float:
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                         capture_output=True, text=True).stdout.strip()
    return float(out or 0)


def eleven_headers():
    """Clave en ELEVENLABS_API_KEY o sesión OAuth del CLI de ElevenLabs. Nunca se imprime."""
    import os
    key = os.environ.get("ELEVENLABS_API_KEY")
    if key:
        return {"xi-api-key": key}
    p = Path.home() / ".config/elevenlabs/auth-keyring.json"
    tok = json.loads(json.loads(p.read_text())["OAuth"])["access_token"]
    return {"Authorization": f"Bearer {tok}"}


def eleven(text: str, f: Path, voice_id: str):
    import urllib.request
    body = json.dumps({
        "text": text,
        "model_id": CFG.get("eleven_model", "eleven_multilingual_v2"),
        "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.25, "use_speaker_boost": True},
    }).encode()
    req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128",
                                 data=body, headers={**eleven_headers(), "content-type": "application/json"})
    f.write_bytes(urllib.request.urlopen(req, timeout=60).read())


async def tts(out: Path):
    d = out / "voz"
    d.mkdir(parents=True, exist_ok=True)
    durs = {}
    vid = CFG.get("eleven_voice_id")
    for ln in CFG["lines"]:
        f = d / f"{ln['id']}.mp3"
        if vid:
            eleven(ln["say"], f, vid)
        else:
            import edge_tts
            await edge_tts.Communicate(ln["say"], CFG["voice"], rate=CFG["rate"]).save(str(f))
        durs[ln["id"]] = round(dur(f), 2)
        print(ln["id"], durs[ln["id"]])
    (d / "dur.json").write_text(json.dumps(durs))


def mix(out: Path):
    video = out / "autodemo.mp4"
    cues = json.loads((out / "cues.json").read_text())
    inputs, filters, labels = ["-i", str(video)], [], []
    for i, c in enumerate(cues, start=1):
        f = out / "voz" / f"{c['id']}.mp3"
        if not f.exists():
            continue
        inputs += ["-i", str(f)]
        ms = int(c["t"] * 1000)
        filters.append(f"[{i}:a]adelay={ms}|{ms},volume=1.6[a{i}]")
        labels.append(f"[a{i}]")
    filters.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0,loudnorm=I=-16:TP=-1.5[aout]")
    dest = out / "autodemo-voz.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filters),
                    "-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", str(dest)],
                   check=True)
    print("Video con voz:", dest, round(dur(dest), 1), "s")


if __name__ == "__main__":
    mode, out = sys.argv[1], Path(sys.argv[2]).resolve()
    asyncio.run(tts(out)) if mode == "tts" else mix(out)
