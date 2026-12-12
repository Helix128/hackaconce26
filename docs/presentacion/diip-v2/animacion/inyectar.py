"""Inyecta fx.css y fx.js en Diip.html (idempotente). Uso: python3 animacion/inyectar.py desde diip-v2/."""
import pathlib, re
d = pathlib.Path(__file__).resolve().parent
html = d.parent / "Diip.html"
s = html.read_text(encoding="utf-8")
s = re.sub(r'<style id="fx">.*?</style><script id="fx">.*?</script>', "", s, flags=re.S)
css = (d / "fx.css").read_text(encoding="utf-8")
js = (d / "fx.js").read_text(encoding="utf-8")
import base64
js = js.replace("QRSVG", "data:image/svg+xml;base64," + base64.b64encode((d / "qr.svg").read_bytes()).decode())
for k in ("12", "30", "45"):
    js = js.replace("UI" + k, "data:image/jpeg;base64," + base64.b64encode((d / "ui" / f"ui{k}.jpg").read_bytes()).decode())
N = 7  # estrictamente 7 láminas
s = re.sub(r"idx=Math\.min\(\d,", f"idx=Math.min({N-1},", s)
s = re.sub(r"if\(idx===\d&&!matchMedia", "if(idx===99&&!matchMedia", s)
s = re.sub(r"'\s/\s\d+'", f"' / {N}'", s)
s = re.sub(r"e\.key==='End'\)go\(\d\)", f"e.key==='End')go({N-1})", s)
i = s.rindex("</html>")
s = s[:i] + f'<style id="fx">{css}</style><script id="fx">{js}</script>' + s[i:]
html.write_text(s, encoding="utf-8")
print("ok", len(s))
