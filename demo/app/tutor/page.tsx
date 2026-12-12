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

  async function post(body: unknown): Promise<boolean> {
    const t = tokenRef.current;
    if (!t) return false;
    setMsg("");
    const r = await fetch("/api/decision", { method: "POST", headers: auth(t), body: JSON.stringify(body) });
    if (r.status === 401) {
      lockLocal("La sesión expiró. Escribe el PIN otra vez.");
      return false;
    }
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      setMsg(`No se guardó el cambio (${r.status}): ${j.error ?? "error"}`);
    }
    await refresh(t);
    return r.ok;
  }

  // Marca la invitación de compañía como atendida. No toca permisos ni aprobaciones.
  async function attendCompany() {
    const t = tokenRef.current;
    if (!t) return;
    const r = await fetch("/api/guide/company", { method: "DELETE", headers: auth(t) });
    if (r.ok) setCompany([]);
    else setMsg(`No se pudo cerrar la invitación (${r.status}).`);
  }

  // Resuelve una solicitud de permiso: permitir aprueba la versión y la cierra; rechazar solo la cierra.
  async function resolvePermission(versionId: string, grant: boolean) {
    const t = tokenRef.current;
    if (!t) return;
    if (grant && !(await post({ versionId, verdict: "aprobada" }))) return;
    const r = await fetch("/api/guide/permission", { method: "DELETE", headers: auth(t), body: JSON.stringify({ versionId }) });
    if (r.ok) setPerms((p) => p.filter((x) => x.versionId !== versionId));
    else setMsg(`No se pudo cerrar la solicitud (${r.status}).`);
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
  const byLabel = (l: Status["label"]) => catalog.versions.filter((v) => v.status.label === l);
  const pending = byLabel("Pendiente");
  const approved = byLabel("Aprobada");
  const discarded = byLabel("Descartada");

  // Una solicitud por versión (la más reciente), con cuántas veces la pidió el niño.
  const asked = new Map<string, { req: PermissionReq; times: number }>();
  for (const p of perms) {
    const prev = asked.get(p.versionId);
    asked.set(p.versionId, { req: p, times: (prev?.times ?? 0) + 1 });
  }
  const askedIds = new Set(asked.keys());
  const waiting = company.length + asked.size;
  const isFull = (v: VersionItem) => v.durationSec > 0 && v.reviewedSec >= v.durationSec;
  const versionLabel = (v: VersionItem) => `${v.title}, edición ${v.edition}`;

  function renderVersion(v: VersionItem, group: "pending" | "approved" | "discarded") {
    const full = isFull(v);
    return (
      <article key={v.id} data-version={v.id} className="d-card tutor-version">
        <div className="tutor-version-head">
          <h3 className="tutor-version-title">{v.title}</h3>
          <span data-testid={`estado-${v.id}`} className={`d-pill d-pill--${v.status.light}`}>
            {v.status.label}
          </span>
          {askedIds.has(v.id) && <span className="d-pill d-pill--neutral">Lo pidió tu hijo</span>}
        </div>
        <p className="tutor-meta">
          Edición {v.edition} · Dura {mmss(v.durationSec)} · Revisado {mmss(v.reviewedSec)} de {mmss(v.durationSec)}
        </p>
        <p className="tutor-reason">{v.status.reason}</p>

        <div className="d-row tutor-marks">
          <button onClick={() => openPreview(v, 0, versionLabel(v))} className="d-btn">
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
          {group === "approved" ? (
            <button onClick={() => post({ versionId: v.id, verdict: "descartada" })} className="d-btn d-btn--danger">
              Quitar de la TV
            </button>
          ) : (
            <>
              <button
                onClick={() => post({ versionId: v.id, verdict: "aprobada" })}
                disabled={!full}
                aria-describedby={full ? undefined : `falta-${v.id}`}
                className="d-btn d-btn--success"
              >
                {group === "discarded" ? "Permitir igual" : "Aprobar"}
              </button>
              {group === "pending" && (
                <button onClick={() => post({ versionId: v.id, verdict: "descartada" })} className="d-btn d-btn--danger">
                  Descartar
                </button>
              )}
            </>
          )}
        </div>
        {group !== "approved" && !full && (
          <p id={`falta-${v.id}`} className="tutor-hint">
            Para aprobar, falta revisar la versión completa.
          </p>
        )}
        {group === "discarded" && active?.conversationPrompt && (
          <p className="tutor-prompt">Pregunta para conversar: «{active.conversationPrompt}»</p>
        )}
      </article>
    );
  }

  return (
    <main className="d-page">
      <header className="tutor-head">
        <div>
          <p className="d-eyebrow">Diip</p>
          <h1 className="tutor-title">Vista del tutor</h1>
          <p className="tutor-criterion">
            Criterio activo: <strong>{active?.label}</strong>
          </p>
        </div>
        <button onClick={lock} className="d-btn">Bloquear</button>
      </header>

      {msg && <p role="alert" className="d-alert" style={{ marginTop: 16 }}>{msg}</p>}

      <section aria-labelledby="pendiente" className={`tutor-inbox${waiting > 0 ? " tutor-inbox--on" : ""}`}>
        <h2 id="pendiente" className="tutor-h2 tutor-h2--first">
          {waiting > 0 ? `Tu hijo te pidió ${waiting === 1 ? "algo" : `${waiting} cosas`}` : "Nada pendiente"}
        </h2>
        <div aria-live="polite">
          {waiting === 0 && (
            <p className="d-muted">Cuando tu hijo pida compañía o un video que aún no aprobaste, aparece aquí.</p>
          )}

          {company.length > 0 && (
            <div className="tutor-ask tutor-ask--company">
              <div>
                <strong>Quiere que lo acompañes</strong>
                <p className="tutor-meta">
                  {hora(company[company.length - 1].at)}
                  {company.length > 1 ? ` · lo pidió ${company.length} veces` : ""}
                </p>
                <p className="tutor-say">{company[company.length - 1].message}</p>
              </div>
              <button onClick={attendCompany} className="d-btn d-btn--accent">Ya voy</button>
            </div>
          )}

          {[...asked.values()].map(({ req, times }) => {
            const v = catalog.versions.find((x) => x.id === req.versionId);
            const full = v ? isFull(v) : false;
            const already = v?.status.label === "Aprobada";
            return (
              <div key={req.versionId} className="tutor-ask">
                <div>
                  <strong>Pidió ver «{req.title}»</strong>
                  <p className="tutor-meta">
                    {hora(req.at)}
                    {times > 1 ? ` · lo pidió ${times} veces` : ""}
                    {v ? ` · ${v.status.label.toLowerCase()} hoy` : ""}
                  </p>
                  {!already && !full && (
                    <p className="tutor-hint">Antes de permitirlo, revisa la versión completa abajo.</p>
                  )}
                </div>
                <div className="d-row">
                  {already ? (
                    <button onClick={() => resolvePermission(req.versionId, false)} className="d-btn">Cerrar</button>
                  ) : (
                    <>
                      <button
                        onClick={() => resolvePermission(req.versionId, true)}
                        disabled={!full}
                        className="d-btn d-btn--success"
                      >
                        Permitir
                      </button>
                      <button onClick={() => resolvePermission(req.versionId, false)} className="d-btn">Ahora no</button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {preview && (
        <div className="d-card tutor-preview" style={{ borderColor: "var(--primary)", marginTop: 24 }}>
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

      <section aria-labelledby="por-decidir">
        <h2 id="por-decidir" className="tutor-h2">
          Por decidir <span className="tutor-count">{pending.length}</span>
        </h2>
        {pending.length === 0 ? <p className="d-muted">No quedan versiones por decidir.</p> : pending.map((v) => renderVersion(v, "pending"))}
      </section>

      <section aria-labelledby="en-tv">
        <h2 id="en-tv" className="tutor-h2">
          En la TV <span className="tutor-count">{approved.length}</span>
        </h2>
        {approved.length === 0 ? (
          <p className="d-muted">Tu hijo todavía no ve nada: aprueba una versión para que aparezca en la TV.</p>
        ) : (
          approved.map((v) => renderVersion(v, "approved"))
        )}
      </section>

      {discarded.length > 0 && (
        <details className="tutor-fold">
          <summary>
            Descartadas <span className="tutor-count">{discarded.length}</span>
          </summary>
          {discarded.map((v) => renderVersion(v, "discarded"))}
        </details>
      )}

      <details className="tutor-fold">
        <summary>Criterio familiar</summary>
        <p className="d-muted">Cambia lo que se sugiere evitar. Tus decisiones por versión se mantienen.</p>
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
      </details>

      <details className="tutor-fold">
        <summary>Herramientas de ensayo</summary>
        <p className="d-muted">Solo para la demo: simula que el archivo de una versión cambió. Su aprobación deja de valer.</p>
        <div className="d-row">
          {catalog.versions.map((v) => (
            <button key={v.id} onClick={() => post({ simulateNewEdition: v.id })} className="d-btn">
              Simular nueva edición de {versionLabel(v)}
            </button>
          ))}
        </div>
      </details>

      <details className="tutor-fold">
        <summary>
          Fichas importadas sin revisar <span className="tutor-count">{catalog.candidates.length}</span>
        </summary>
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
      </details>
    </main>
  );
}
