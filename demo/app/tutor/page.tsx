"use client";
// Vista del tutor: PIN temporal, criterio familiar, revisión por versión, previsualización privada,
// bandeja de fichas importadas y solicitudes de la TV sin contexto.
// El token vive solo en estado React (y una ref para pagehide): nada de cookies ni storage.
import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";

const C = { red: "#E63946", blue: "#1E88E5", green: "#43A047", yellow: "#FFD60A" };

interface Mark { id: string; startSec: number; endSec: number; description: string }
interface Opinion { reviewer: string; markId: string; confirms: boolean; note: string }
interface Status { light: "verde" | "amarillo" | "rojo"; label: "Aprobada" | "Pendiente" | "Descartada"; reason: string }
interface VersionItem {
  id: string;
  title: string;
  edition: number;
  durationSec: number;
  reviewedSec: number;
  fileHash: string;
  marks: Mark[];
  opinions: Opinion[];
  status: Status;
}
interface Criterion { id: string; label: string; conversationPrompt?: string }
interface Candidate { source: string; sourceItemId: string; title: string; url: string; fetchedAt: string; reviewStatus: string; isExample: boolean }
interface Catalog { activeCriterionId: string; criteria: Criterion[]; versions: VersionItem[]; candidates: Candidate[] }
interface CompanyEvent { action: string; at: string | number; message: string }
interface PermissionReq { versionId: string; title: string; at: string | number }

const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const hora = (at: string | number) => {
  const d = new Date(at);
  return Number.isNaN(d.getTime()) ? String(at) : d.toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
};
const lightColor = (l: Status["light"]) => (l === "verde" ? C.green : l === "rojo" ? C.red : C.yellow);
const lightText = (l: Status["light"]) => (l === "amarillo" ? "#111" : "#fff");

const s = {
  main: { fontFamily: "Arial, Helvetica, sans-serif", background: "#fff", color: "#111", fontSize: 20, padding: 24, maxWidth: 1200, margin: "0 auto", lineHeight: 1.4 } as CSSProperties,
  btn: { fontFamily: "Arial, Helvetica, sans-serif", fontSize: 18, padding: "10px 16px", borderRadius: 8, border: "2px solid #111", background: "#fff", cursor: "pointer", margin: "4px 8px 4px 0" } as CSSProperties,
  card: { border: "2px solid #ccc", borderRadius: 12, padding: 16, margin: "12px 0" } as CSSProperties,
  h2: { fontSize: 26, margin: "24px 0 8px" } as CSSProperties,
  small: { fontSize: 18, color: "#333" } as CSSProperties,
};
const solid = (bg: string, fg = "#fff"): CSSProperties => ({ ...s.btn, background: bg, color: fg, borderColor: bg });

export default function TutorPage() {
  const [token, setToken] = useState<string | null>(null);
  const tokenRef = useRef<string | null>(null);
  const [pin, setPin] = useState("");
  const [pinMsg, setPinMsg] = useState("");
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [msg, setMsg] = useState("");
  const [company, setCompany] = useState<CompanyEvent[]>([]);
  const [perms, setPerms] = useState<PermissionReq[]>([]);
  const [preview, setPreview] = useState<{ versionId: string; url: string; startSec: number; label: string } | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  const auth = useCallback((t: string): Record<string, string> => ({ "x-tutor-token": t, "content-type": "application/json" }), []);

  const lockLocal = useCallback((why: string) => {
    setToken(null);
    tokenRef.current = null;
    setCatalog(null);
    setCompany([]);
    setPerms([]);
    setPreview((p) => {
      if (p) URL.revokeObjectURL(p.url);
      return null;
    });
    setPinMsg(why);
  }, []);

  const refresh = useCallback(
    async (t: string) => {
      const r = await fetch("/api/catalog", { headers: auth(t), cache: "no-store" });
      const j = await r.json();
      if (!j.tutor) return lockLocal("La sesión expiró. Escribe el PIN otra vez.");
      setCatalog(j as Catalog);
    },
    [auth, lockLocal],
  );

  async function unlock(e: FormEvent) {
    e.preventDefault();
    setPinMsg("");
    const r = await fetch("/api/catalog/unlock", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pin }) });
    const j = await r.json().catch(() => ({}));
    setPin("");
    if (r.ok && j.token) {
      setToken(j.token);
      tokenRef.current = j.token;
      await refresh(j.token);
    } else if (r.status === 429) {
      setPinMsg(`Bloqueado por demasiados intentos. Espera ${j.retryAfterSec ?? 60} s.`);
    } else {
      setPinMsg(`PIN incorrecto. Intentos restantes: ${j.remaining ?? "?"}.`);
    }
  }

  async function lock() {
    const t = tokenRef.current;
    if (t) await fetch("/api/catalog/unlock", { method: "DELETE", headers: auth(t) }).catch(() => {});
    lockLocal("Vista bloqueada.");
  }

  // Bloqueo best-effort al cerrar o cambiar de página.
  useEffect(() => {
    const onHide = () => {
      const t = tokenRef.current;
      if (t) fetch("/api/catalog/unlock", { method: "DELETE", headers: { "x-tutor-token": t }, keepalive: true }).catch(() => {});
    };
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
  }, []);

  // Solicitudes de la TV: polling cada 2 s. Si la ruta aún no existe (404) se muestra «Sin solicitudes».
  useEffect(() => {
    if (!token) return;
    let alive = true;
    const poll = async () => {
      try {
        const r = await fetch("/api/guide/company", { headers: auth(token), cache: "no-store" });
        const j = r.ok ? await r.json() : null;
        if (alive) setCompany(Array.isArray(j?.events) ? j.events : []);
      } catch {
        if (alive) setCompany([]);
      }
      try {
        const r = await fetch("/api/guide/permission", { headers: auth(token), cache: "no-store" });
        const j = r.ok ? await r.json() : null;
        if (alive) setPerms(Array.isArray(j?.requests) ? j.requests : []);
      } catch {
        if (alive) setPerms([]);
      }
    };
    poll();
    const id = setInterval(poll, 2000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [token, auth]);

  async function post(body: unknown) {
    const t = tokenRef.current;
    if (!t) return;
    setMsg("");
    const r = await fetch("/api/decision", { method: "POST", headers: auth(t), body: JSON.stringify(body) });
    if (r.status === 401) return lockLocal("La sesión expiró. Escribe el PIN otra vez.");
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      setMsg(`No se pudo guardar (${r.status}): ${j.error ?? "error"}`);
    }
    await refresh(t);
  }

  async function openPreview(v: VersionItem, startSec: number, label: string) {
    const t = tokenRef.current;
    if (!t) return;
    const r = await fetch("/api/preview", { method: "POST", headers: auth(t), body: JSON.stringify({ versionId: v.id }) });
    if (!r.ok) return setMsg(`No se pudo abrir la previsualización (${r.status}).`);
    const blob = await r.blob();
    const url = URL.createObjectURL(blob);
    setPreview((p) => {
      if (p) URL.revokeObjectURL(p.url);
      return { versionId: v.id, url, startSec, label };
    });
  }

  if (!token || !catalog) {
    return (
      <main style={s.main}>
        <h1 style={{ fontSize: 34 }}>Diip · vista del tutor</h1>
        <p>Escribe el PIN temporal que muestra la terminal del servidor.</p>
        <form onSubmit={unlock}>
          <label style={{ fontSize: 22 }}>
            PIN{" "}
            <input
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              inputMode="numeric"
              autoComplete="off"
              aria-label="PIN del tutor"
              style={{ fontSize: 24, padding: 8, width: 140, fontFamily: "Arial, Helvetica, sans-serif" }}
            />
          </label>{" "}
          <button type="submit" style={solid(C.blue)}>Desbloquear</button>
        </form>
        {pinMsg && <p role="status" style={{ color: C.red, fontWeight: "bold" }}>{pinMsg}</p>}
      </main>
    );
  }

  const active = catalog.criteria.find((c) => c.id === catalog.activeCriterionId);

  return (
    <main style={s.main}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap" }}>
        <h1 style={{ fontSize: 34, margin: 0 }}>Diip · vista del tutor</h1>
        <button onClick={lock} style={solid("#111")}>Bloquear</button>
      </div>

      <section>
        <h2 style={s.h2}>Criterio familiar activo</h2>
        {catalog.criteria.map((c) => (
          <button
            key={c.id}
            onClick={() => post({ activeCriterionId: c.id })}
            aria-pressed={c.id === catalog.activeCriterionId}
            style={c.id === catalog.activeCriterionId ? solid(C.blue) : s.btn}
          >
            {c.id === catalog.activeCriterionId ? "✓ " : ""}{c.label}
          </button>
        ))}
      </section>

      {msg && <p role="alert" style={{ color: C.red, fontWeight: "bold" }}>{msg}</p>}

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)", gap: 24 }}>
        <div>
          <h2 style={s.h2}>Versiones</h2>
          {preview && (
            <div style={{ ...s.card, borderColor: C.blue }}>
              <strong>Previsualización privada: {preview.label}</strong>
              <video
                ref={videoRef}
                key={preview.url}
                src={preview.url}
                controls
                autoPlay
                muted
                style={{ width: "100%", marginTop: 8, background: "#000" }}
                onLoadedMetadata={(e) => {
                  e.currentTarget.currentTime = preview.startSec;
                }}
              />
              <button onClick={() => setPreview((p) => (p && URL.revokeObjectURL(p.url), null))} style={s.btn}>Cerrar previsualización</button>
            </div>
          )}
          {catalog.versions.map((v) => {
            const full = v.durationSec > 0 && v.reviewedSec >= v.durationSec;
            return (
              <article key={v.id} data-version={v.id} style={{ ...s.card, borderLeft: `10px solid ${lightColor(v.status.light)}` }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                  <strong style={{ fontSize: 24 }}>{v.title}</strong>
                  <span
                    data-testid={`estado-${v.id}`}
                    style={{ background: lightColor(v.status.light), color: lightText(v.status.light), padding: "4px 12px", borderRadius: 999, fontWeight: "bold" }}
                  >
                    {v.status.label}
                  </span>
                </div>
                <p style={{ margin: "6px 0" }}>{v.status.reason}</p>
                <p style={{ ...s.small, margin: "6px 0" }}>
                  Edición {v.edition} · Duración {mmss(v.durationSec)} · Revisado {mmss(v.reviewedSec)} de {mmss(v.durationSec)}
                </p>
                <div>
                  <button onClick={() => openPreview(v, 0, `${v.title}, edición ${v.edition}`)} style={s.btn}>Ver versión completa</button>
                  {v.marks.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => openPreview(v, Math.max(0, m.startSec - 3), `${v.title} · ${mmss(m.startSec)}–${mmss(m.endSec)}`)}
                      style={{ ...s.btn, borderColor: C.blue }}
                    >
                      {mmss(m.startSec)}–{mmss(m.endSec)} · {m.description}
                    </button>
                  ))}
                </div>
                {v.opinions.length > 0 && (
                  <ul style={{ paddingLeft: 20 }}>
                    {v.opinions.map((o, i) => (
                      <li key={i}>
                        <span style={{ background: "#eee", padding: "2px 8px", borderRadius: 6, fontSize: 18 }}>Ejemplo preparado</span>{" "}
                        <strong>{o.reviewer}:</strong> {o.note}
                      </li>
                    ))}
                  </ul>
                )}
                <div style={{ marginTop: 8 }}>
                  <button
                    onClick={() => post({ versionId: v.id, verdict: "aprobada" })}
                    disabled={!full}
                    style={full ? solid(C.green) : { ...s.btn, opacity: 0.5, cursor: "not-allowed" }}
                  >
                    Aprobar
                  </button>
                  <button onClick={() => post({ versionId: v.id, verdict: "descartada" })} style={solid(C.red)}>Descartar</button>
                  <button onClick={() => post({ simulateNewEdition: v.id })} style={s.btn}>Simular nueva edición</button>
                  {!full && <p style={{ ...s.small, margin: "4px 0" }}>No se puede aprobar: falta revisar la versión completa.</p>}
                </div>
                {v.status.label === "Descartada" && active?.conversationPrompt && (
                  <p style={{ background: "#FFF8D6", padding: 10, borderRadius: 8 }}>
                    Pregunta sugerida para conversar: «{active.conversationPrompt}»
                  </p>
                )}
              </article>
            );
          })}

          <h2 style={s.h2}>Fichas importadas, falta revisar</h2>
          <p style={s.small}>Solo metadatos con procedencia. No se reproducen ni se pueden aprobar sin una versión revisada propia.</p>
          {catalog.candidates.map((c) => (
            <div key={`${c.source}|${c.sourceItemId}`} style={{ ...s.card, borderStyle: "dashed" }}>
              <strong>{c.title}</strong>
              <p style={{ ...s.small, margin: "4px 0" }}>
                Fuente: {c.source} · Consultada: {hora(c.fetchedAt)} {new Date(c.fetchedAt).toLocaleDateString("es-CL")}
                {c.isExample ? " · Ejemplo" : ""}
              </p>
              <p style={{ ...s.small, margin: "4px 0", wordBreak: "break-all" }}>
                Procedencia:{" "}
                <a href={c.url} target="_blank" rel="noopener noreferrer nofollow">{c.url}</a>
              </p>
              <span style={{ background: C.yellow, padding: "2px 10px", borderRadius: 999, fontWeight: "bold" }}>Falta revisar</span>
            </div>
          ))}
        </div>

        <aside>
          <h2 style={s.h2}>Solicitudes</h2>
          {company.length === 0 ? (
            <p>Sin solicitudes</p>
          ) : (
            <ul style={{ paddingLeft: 20 }}>
              {company.map((e, i) => (
                <li key={i} style={{ margin: "8px 0" }}>
                  <strong>{hora(e.at)}</strong> · {e.message}
                </li>
              ))}
            </ul>
          )}
          <h2 style={s.h2}>Permisos pedidos</h2>
          {perms.length === 0 ? (
            <p>Sin solicitudes</p>
          ) : (
            <ul style={{ paddingLeft: 20 }}>
              {perms.map((p, i) => (
                <li key={i} style={{ margin: "8px 0" }}>
                  <strong>{hora(p.at)}</strong> · {p.title} ({p.versionId})
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </main>
  );
}
