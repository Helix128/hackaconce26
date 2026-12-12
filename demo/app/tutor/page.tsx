"use client";
// Vista del tutor: PIN temporal, criterio familiar, revisión por versión, previsualización privada,
// bandeja de fichas importadas y solicitudes de la TV sin contexto.
// El token vive solo en estado React (y una ref para pagehide): nada de cookies ni storage.
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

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
      setPinMsg(`Demasiados intentos. Espera ${j.retryAfterSec ?? 60} s y vuelve a probar.`);
    } else {
      setPinMsg(`PIN incorrecto. Te quedan ${j.remaining ?? "?"} intentos.`);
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
      setMsg(`No se guardó el cambio (${r.status}): ${j.error ?? "error"}`);
    }
    await refresh(t);
  }

  async function openPreview(v: VersionItem, startSec: number, label: string) {
    const t = tokenRef.current;
    if (!t) return;
    const r = await fetch("/api/preview", { method: "POST", headers: auth(t), body: JSON.stringify({ versionId: v.id }) });
    if (!r.ok) return setMsg(`No se abrió la previsualización (${r.status}).`);
    const blob = await r.blob();
    const url = URL.createObjectURL(blob);
    setPreview((p) => {
      if (p) URL.revokeObjectURL(p.url);
      return { versionId: v.id, url, startSec, label };
    });
  }

  if (!token || !catalog) {
    return (
      <main className="d-page tutor-pin">
        <p className="d-eyebrow">Diip</p>
        <h1 className="tutor-title">Vista del tutor</h1>
        <p className="d-muted">Escribe el PIN temporal que aparece en la terminal del servidor.</p>
        <form onSubmit={unlock}>
          <label htmlFor="pin">PIN del tutor</label>
          <div className="d-row">
            <input
              id="pin"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              inputMode="numeric"
              autoComplete="off"
              autoFocus
            />
            <button type="submit" className="d-btn d-btn--primary">Desbloquear</button>
          </div>
        </form>
        {pinMsg && <p role="status" className="d-alert" style={{ marginTop: 16 }}>{pinMsg}</p>}
      </main>
    );
  }

  const active = catalog.criteria.find((c) => c.id === catalog.activeCriterionId);

  return (
    <main className="d-page">
      <header className="tutor-head">
        <div>
          <p className="d-eyebrow">Diip</p>
          <h1 className="tutor-title">Vista del tutor</h1>
        </div>
        <button onClick={lock} className="d-btn">Bloquear</button>
      </header>

      <section aria-labelledby="criterio">
        <h2 id="criterio" className="tutor-h2">Criterio familiar activo</h2>
        <div className="d-row">
          {catalog.criteria.map((c) => (
            <button
              key={c.id}
              onClick={() => post({ activeCriterionId: c.id })}
              aria-pressed={c.id === catalog.activeCriterionId}
              className="d-btn"
            >
              {c.label}
            </button>
          ))}
        </div>
      </section>

      {msg && <p role="alert" className="d-alert" style={{ marginTop: 16 }}>{msg}</p>}

      <div className="tutor-grid">
        <div>
          <h2 className="tutor-h2">Versiones</h2>
          {preview && (
            <div className="d-card tutor-preview" style={{ borderColor: "var(--primary)", marginBottom: 12 }}>
              <strong>Previsualización privada: {preview.label}</strong>
              <video
                ref={videoRef}
                key={preview.url}
                src={preview.url}
                controls
                autoPlay
                muted
                onLoadedMetadata={(e) => {
                  e.currentTarget.currentTime = preview.startSec;
                }}
              />
              <button onClick={() => setPreview((p) => (p && URL.revokeObjectURL(p.url), null))} className="d-btn">
                Cerrar previsualización
              </button>
            </div>
          )}
          {catalog.versions.map((v) => {
            const full = v.durationSec > 0 && v.reviewedSec >= v.durationSec;
            return (
              <article key={v.id} data-version={v.id} className="d-card">
                <div className="tutor-version-head">
                  <h3 className="tutor-version-title">{v.title}</h3>
                  <span data-testid={`estado-${v.id}`} className={`d-pill d-pill--${v.status.light}`}>
                    {v.status.label}
                  </span>
                </div>
                <p style={{ margin: "8px 0" }}>{v.status.reason}</p>
                <p className="tutor-meta">
                  Edición {v.edition} · Dura {mmss(v.durationSec)} · Revisado {mmss(v.reviewedSec)} de {mmss(v.durationSec)}
                </p>
                <div className="d-row tutor-marks">
                  <button onClick={() => openPreview(v, 0, `${v.title}, edición ${v.edition}`)} className="d-btn">
                    Ver versión completa
                  </button>
                  {v.marks.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => openPreview(v, Math.max(0, m.startSec - 3), `${v.title} · ${mmss(m.startSec)}–${mmss(m.endSec)}`)}
                      className="d-btn tutor-mark"
                    >
                      <span className="tutor-mark-time">{mmss(m.startSec)}–{mmss(m.endSec)}</span> {m.description}
                    </button>
                  ))}
                </div>
                {v.opinions.length > 0 && (
                  <ul className="tutor-opinions">
                    {v.opinions.map((o, i) => (
                      <li key={i}>
                        <span className="d-pill d-pill--neutral">Ejemplo preparado</span> <strong>{o.reviewer}:</strong> {o.note}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="d-row tutor-actions">
                  <button
                    onClick={() => post({ versionId: v.id, verdict: "aprobada" })}
                    disabled={!full}
                    aria-describedby={full ? undefined : `falta-${v.id}`}
                    className="d-btn d-btn--success"
                  >
                    Aprobar
                  </button>
                  <button onClick={() => post({ versionId: v.id, verdict: "descartada" })} className="d-btn d-btn--danger">
                    Descartar
                  </button>
                  <button onClick={() => post({ simulateNewEdition: v.id })} className="d-btn">
                    Simular nueva edición
                  </button>
                </div>
                {!full && (
                  <p id={`falta-${v.id}`} className="tutor-hint">
                    Para aprobar, falta revisar la versión completa.
                  </p>
                )}
                {v.status.label === "Descartada" && active?.conversationPrompt && (
                  <p className="tutor-prompt">Pregunta para conversar: «{active.conversationPrompt}»</p>
                )}
              </article>
            );
          })}

          <h2 className="tutor-h2">Fichas importadas sin revisar</h2>
          <p className="d-muted">
            Solo metadatos con procedencia. No se reproducen ni se aprueban hasta tener una versión revisada propia.
          </p>
          {catalog.candidates.length === 0 && <p className="d-muted">No hay fichas importadas.</p>}
          {catalog.candidates.map((c) => (
            <div key={`${c.source}|${c.sourceItemId}`} className="d-card tutor-candidate">
              <div className="tutor-version-head">
                <strong>{c.title}</strong>
                <span className="d-pill d-pill--amarillo">Falta revisar</span>
              </div>
              <p className="tutor-meta">
                Fuente: {c.source} · Consultada: {hora(c.fetchedAt)} {new Date(c.fetchedAt).toLocaleDateString("es-CL")}
                {c.isExample ? " · Ejemplo" : ""}
              </p>
              <p className="tutor-meta">
                Procedencia:{" "}
                <a href={c.url} target="_blank" rel="noopener noreferrer nofollow">{c.url}</a>
              </p>
            </div>
          ))}
        </div>

        <aside className="tutor-aside" aria-label="Avisos desde la TV">
          <h2 className="tutor-h2">Solicitudes</h2>
          {company.length === 0 ? (
            <p className="d-muted">Sin solicitudes</p>
          ) : (
            <ul className="tutor-feed" aria-live="polite">
              {company.map((e, i) => (
                <li key={i}>
                  <time>{hora(e.at)}</time>
                  {e.message}
                </li>
              ))}
            </ul>
          )}
          <h2 className="tutor-h2">Permisos pedidos</h2>
          {perms.length === 0 ? (
            <p className="d-muted">Sin solicitudes</p>
          ) : (
            <ul className="tutor-feed" aria-live="polite">
              {perms.map((p, i) => (
                <li key={i}>
                  <time>{hora(p.at)}</time>
                  {p.title} <span className="d-muted">({p.versionId})</span>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </main>
  );
}
