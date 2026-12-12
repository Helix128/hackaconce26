#!/usr/bin/env python3
"""Cama musical suave para el video social: pads cálidos + celesta lejana. MIDI escrito a mano (sin librerías)
y renderizado con FluidSynth + GeneralUser GS. Uso: python3 musica.py <soundfont.sf2> <segundos>"""
import struct, subprocess, sys

SF, SECS = sys.argv[1], float(sys.argv[2])
TPQ, BPM = 480, 76
spb = 60 / BPM

def vlq(n):
    b = [n & 0x7F]; n >>= 7
    while n: b.insert(0, (n & 0x7F) | 0x80); n >>= 7
    return bytes(b)

events = []  # (tick, bytes)
def at(t, *msg): events.append((t, bytes(msg)))

# Canales: 0 Warm Pad (89), 1 Pad Halo (94), 2 Celesta (8), 3 Fretless/bajo suave (35)
for ch, prog, vol, rev, cho in [(0, 89, 70, 110, 60), (1, 94, 38, 120, 70), (2, 8, 34, 127, 40), (3, 32, 48, 70, 10)]:
    at(0, 0xC0 | ch, prog); at(0, 0xB0 | ch, 7, vol); at(0, 0xB0 | ch, 91, rev); at(0, 0xB0 | ch, 93, cho)

# Progresión luminosa en Re mayor: D – Bm – G – A (sus), 2 compases cada acorde (4/4)
chords = [
    ([50, 57, 62, 66, 69], 38),  # Dmaj add9-ish
    ([47, 54, 59, 62, 66], 35),  # Bm
    ([43, 55, 59, 62, 67], 31),  # Gmaj
    ([45, 52, 57, 61, 64], 33),  # A
]
bar = 4 * TPQ
total_bars = int(SECS / (4 * spb)) + 1
t = 0
mel = [74, 76, 78, 81, 78, 76, 74, 73]
i = 0
while t < total_bars * bar:
    notes, bass = chords[(t // (2 * bar)) % 4]
    dur = 2 * bar
    for n in notes:
        at(t, 0x90, n, 52); at(t + dur - 10, 0x80, n, 0)
    for n in notes[2:]:
        at(t, 0x91, n + 12, 40); at(t + dur - 10, 0x81, n + 12, 0)
    at(t, 0x93, bass, 60); at(t + dur - 10, 0x83, bass, 0)
    # celesta: 3 notas espaciadas por cada 2 compases, muy suave
    for k, off in enumerate((0, int(1.5 * TPQ), 3 * TPQ + TPQ // 2)):
        n = mel[(i + k) % len(mel)]
        at(t + bar + off, 0x92, n, 36 - k * 4); at(t + bar + off + TPQ, 0x82, n, 0)
    i += 3
    t += dur

# Fade final con CC11 (expresión) en los últimos 3 s
end = int(SECS / spb * TPQ)
steps = 24
for s in range(steps + 1):
    tt = end - int(3 / spb * TPQ) + int(s * (3 / spb * TPQ) / steps)
    for ch in range(4):
        at(tt, 0xB0 | ch, 11, max(0, 127 - int(127 * s / steps)))
# Fade-in inicial
for s in range(13):
    for ch in range(4):
        at(int(s * TPQ / 6), 0xB0 | ch, 11, min(127, 10 + s * 10))

events = [e for e in events if e[0] <= end + TPQ]
events.sort(key=lambda e: (e[0], e[1][0] & 0xF0 != 0x80))
trk = bytearray(); last = 0
trk += vlq(0) + b"\xFF\x51\x03" + struct.pack(">I", int(spb * 1e6))[1:]
for tick, msg in events:
    trk += vlq(tick - last) + msg; last = tick
trk += vlq(0) + b"\xFF\x2F\x00"
mid = b"MThd" + struct.pack(">IHHH", 6, 0, 1, TPQ) + b"MTrk" + struct.pack(">I", len(trk)) + trk
open("musica.mid", "wb").write(mid)
subprocess.run(["fluidsynth", "-ni", "-g", "0.6", "-r", "44100", "-F", "musica.wav", SF, "musica.mid"], check=True,
               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "musica.wav", "-t", str(SECS), "-af",
                "highpass=f=70,lowpass=f=7000,afade=t=in:d=1.5,loudnorm=I=-30:TP=-6", "-b:a", "160k", "musica.mp3"], check=True)
print("ok musica.mp3")
