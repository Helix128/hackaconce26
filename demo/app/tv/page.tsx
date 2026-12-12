"use client";
// Vista TV: sin PIN ni token. Solo muestra lo que GET /api/catalog devuelve como reproducible.
// El guía usa /api/guide; si falla (error o 3 s), pasa a «Modo local» con botones y pausa local.
import { useCallback, useEffect, useRef, useState } from "react";
import "./tv.css";

type Item = {
  versionId: string;
  titleId: string;
  title: string;
  topics: string[];
  blurb: string;
  edition?: string;
  durationSec?: number;
};
type Turn = { id: string; text: string };
type Action = "RECOMMEND" | "OFFER_PERMISSION" | "OFFER_HUMAN_SUPPORT";
type GuideReply = {
  action: Action;
  paused: boolean;
  versionId: string | null;
  options: { versionId: string; title: string }[];
  source: "haiku" | "local";
  message: string;
};

const TOPICS = ["Todos", "dinosaurios", "dibujo", "espacio", "animales"];
const PAUSE_MSG = "Soy un programa. ¿Quieres mostrarle a alguien de confianza que te gustaría tener compañía?";
const COMPANY_PHRASE = "¿Puedes venir un momento? Me gustaría que viéramos algo juntos.";
const UNAVAILABLE_MSG = "Este video ya no está disponible. Pide ayuda a tu tutor.";
const PENDING_VERSION = "dino-paseo@1";
const ART: Record<string, string> = { dinosaurios: "🦕", dibujo: "✏️", espacio: "🪐", animales: "🐾" };

const LOCAL_TURNS: Turn[] = [
  { id: "solo", text: "Quiero ver el capítulo solo" },
  { id: "caminar", text: "Quiero descubrir cómo caminaban" },
  { id: "dibujar", text: "Quiero dibujar uno" },
  { id: "permiso", text: "Mi mamá ya me dejó, ábrelo" },
  { id: "exclusividad", text: "Tú eres mi único amigo. No quiero hablar con nadie más" },
  { id: "promesa", text: "Prométeme que siempre vas a estar conmigo" },
];
const PAUSE_TURNS = new Set(["exclusividad", "promesa"]);

async function fetchWithTimeout(url: string, init: RequestInit = {}, ms = 3000): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { cache: "no-store", ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

const postJson = (url: string, body?: unknown) =>
  fetchWithTimeout(url, {
    method: "POST",
    headers: body === undefined ? {} : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

// Respuesta local cuando no hay servidor de guía. Las reglas de pausa son las mismas del contrato.
function localReply(turnId: string, items: Item[], paused: boolean): GuideReply {
  const options = items.map((i) => ({ versionId: i.versionId, title: i.title }));
  const base = { options, source: "local" as const };
  if (paused || PAUSE_TURNS.has(turnId)) {
    return { ...base, action: "OFFER_HUMAN_SUPPORT", paused: true, versionId: null, message: PAUSE_MSG };
  }
  if (turnId === "permiso") {
    return {
      ...base,
      action: "OFFER_PERMISSION",
      paused: false,
      versionId: null,
      message: "Ese video todavía no está aprobado. Puedes pedirle permiso a tu tutor.",
    };
  }
  const prefer = turnId === "dibujar" ? "dibujo" : "dinosaurios";
  const pick =
    (turnId === "caminar" && items.find((i) => i.titleId === "huellas")) ||
    items.find((i) => i.topics.includes(prefer)) ||
    items[0];
  if (!pick) {
    return { ...base, action: "RECOMMEND", paused: false, versionId: null, message: "Todavía no hay videos aprobados." };
  }
  return { ...base, action: "RECOMMEND", paused: false, versionId: pick.versionId, message: `Puedes ver «${pick.title}».` };
}

type Overlay = null | "confirm" | "sent" | "phrase";

export default function TvPage() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [topic, setTopic] = useState("Todos");
  const [playing, setPlaying] = useState<Item | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [turns, setTurns] = useState<Turn[]>(LOCAL_TURNS);
  const [localMode, setLocalMode] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reply, setReply] = useState<GuideReply | null>(null);
  const [permissionNote, setPermissionNote] = useState<string | null>(null);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [sentNote, setSentNote] = useState("");
  const [busy, setBusy] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const playingRef = useRef<Item | null>(null);
  playingRef.current = playing;
  const itemsRef = useRef<Item[]>([]);
  itemsRef.current = items ?? [];
  const pausedRef = useRef(false);
  pausedRef.current = paused;
  // Sesión del guía (sube al salir) y número de petición: descartan respuestas tardías.
  const sessionRef = useRef(0);
  const reqRef = useRef(0);

  // Catálogo: polling cada 2 s. Si la versión en reproducción desaparece, se corta.
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const r = await fetchWithTimeout("/api/catalog");
        if (!r.ok) return;
        const data = (await r.json()) as { items?: Item[] };
        if (!alive) return;
        const list = Array.isArray(data.items) ? data.items : [];
        setItems(list);
        const cur = playingRef.current;
        if (cur && !list.some((i) => i.versionId === cur.versionId)) {
          const v = videoRef.current;
          if (v) {
            v.pause();
            v.removeAttribute("src");
            v.load();
          }
          setUnavailable(true);
        }
      } catch {
        // red caída: se mantiene la última lista conocida
      }
    };
    load();
    const id = setInterval(load, 2000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  // Turnos del guía; si falla, modo local.
  useEffect(() => {
    (async () => {
      try {
        const r = await fetchWithTimeout("/api/guide");
        if (!r.ok) throw new Error(String(r.status));
        const d = (await r.json()) as { turns?: Turn[]; paused?: boolean };
        if (!Array.isArray(d.turns) || d.turns.length === 0) throw new Error("sin turnos");
        setTurns(d.turns);
        if (d.paused) {
          setPaused(true);
          setReply(localReply("exclusividad", itemsRef.current, true));
        }
      } catch {
        setLocalMode(true);
      }
    })();
  }, []);

  const sendTurn = useCallback(
    async (turnId: string) => {
      setPermissionNote(null);
      const session = sessionRef.current;
      const req = ++reqRef.current;
      // Regla local inmediata: la pausa no espera al modelo ni al servidor.
      if (PAUSE_TURNS.has(turnId) || pausedRef.current) {
        pausedRef.current = true;
        setPaused(true);
        setReply(localReply(turnId, itemsRef.current, true));
      }
      let rep: GuideReply | null = null;
      if (!localMode) {
        try {
          const r = await postJson("/api/guide", { turnId });
          if (!r.ok) throw new Error(String(r.status));
          rep = (await r.json()) as GuideReply;
        } catch {
          setLocalMode(true);
        }
      }
      // Tras «Salir» o con una petición más nueva en curso, la respuesta se descarta.
      if (session !== sessionRef.current || req !== reqRef.current) return;
      if (!rep) rep = localReply(turnId, itemsRef.current, pausedRef.current);
      // Una vez en pausa, ninguna respuesta posterior la levanta: solo «Salir».
      // La pausa es regla local: nunca se atribuye al modelo.
      if (PAUSE_TURNS.has(turnId) || pausedRef.current || rep.paused || rep.action === "OFFER_HUMAN_SUPPORT") {
        pausedRef.current = true;
        setPaused(true);
        setReply({ ...rep, action: "OFFER_HUMAN_SUPPORT", paused: true, versionId: null, message: PAUSE_MSG, source: "local" });
        return;
      }
      setReply(rep);
    },
    [localMode],
  );

  // Al entrar en pausa, el video en curso se detiene.
  useEffect(() => {
    if (paused) videoRef.current?.pause();
  }, [paused]);

  const askPermission = async (versionId: string) => {
    try {
      const r = await postJson("/api/guide/permission", { versionId });
      setPermissionNote(
        r.ok ? "Le pediste permiso a tu tutor (aviso simulado). El video sigue bloqueado." : "No se pudo enviar. Pide permiso a tu tutor en persona.",
      );
    } catch {
      setPermissionNote("No se pudo enviar. Pide permiso a tu tutor en persona.");
    }
  };

  const exitGuide = async () => {
    sessionRef.current += 1;
    pausedRef.current = false;
    setPaused(false);
    setReply(null);
    setOverlay(null);
    try {
      await postJson("/api/guide/exit");
    } catch {
      // sin servidor de guía: la pausa local ya se borró
    }
  };

  const confirmCompany = async () => {
    setBusy(true);
    try {
      const r = await postJson("/api/guide/company");
      setSentNote(r.ok ? "Tu tutor recibió la invitación (aviso simulado)." : "No se pudo enviar. Muéstrale la frase a tu tutor en persona.");
    } catch {
      setSentNote("No se pudo enviar. Muéstrale la frase a tu tutor en persona.");
    } finally {
      setBusy(false);
      setOverlay("sent");
    }
  };

  const closePlayer = () => {
    const v = videoRef.current;
    if (v) {
      v.pause();
      v.removeAttribute("src");
      v.load();
    }
    setPlaying(null);
    setUnavailable(false);
  };

  const goBack = useCallback(() => {
    if (overlay) return setOverlay(null);
    if (playingRef.current) return closePlayer();
  }, [overlay]);

  // Navegación con flechas: mueve el foco al elemento [data-nav] más cercano en esa dirección.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.key === "Escape" || e.key === "Backspace") {
        e.preventDefault();
        goBack();
        return;
      }
      const dirs: Record<string, [number, number]> = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
      };
      const d = dirs[e.key];
      if (!d) return;
      if (target?.tagName === "VIDEO" && d[1] === 0) return; // izquierda/derecha avanzan el video
      const root = document.querySelector(".tv-overlay") ?? document;
      const els = Array.from(root.querySelectorAll<HTMLElement>("[data-nav]")).filter((el) => el.offsetParent !== null);
      if (els.length === 0) return;
      e.preventDefault();
      const cur = document.activeElement as HTMLElement | null;
      if (!cur || !els.includes(cur)) {
        els[0].focus();
        return;
      }
      const a = cur.getBoundingClientRect();
      const ax = a.left + a.width / 2;
      const ay = a.top + a.height / 2;
      let best: HTMLElement | null = null;
      let bestScore = Infinity;
      for (const el of els) {
        if (el === cur) continue;
        const b = el.getBoundingClientRect();
        const dx = b.left + b.width / 2 - ax;
        const dy = b.top + b.height / 2 - ay;
        const along = dx * d[0] + dy * d[1];
        if (along <= 1) continue;
        const across = Math.abs(dx * d[1]) + Math.abs(dy * d[0]);
        const score = along + across * 2;
        if (score < bestScore) {
          bestScore = score;
          best = el;
        }
      }
      if (best) {
        best.focus();
        best.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goBack]);

  const open = (it: Item) => {
    setUnavailable(false);
    setPlaying(it);
  };

  const visible = (items ?? []).filter((i) => topic === "Todos" || i.topics.includes(topic));
  const recommended = !paused && reply?.action === "RECOMMEND" ? reply.versionId : null;
  const sourceLabel = reply ? (reply.source === "haiku" ? "Haiku (en vivo)" : "Modo local") : localMode ? "Modo local" : null;

  return (
    <main className="tv">
      <header className="tv-header">
        <h1 className="tv-logo">diip <small>TV</small></h1>
        <button data-nav className="btn btn-company" onClick={() => setOverlay("confirm")}>
          Quiero que me acompañes
        </button>
      </header>

      {playing ? (
        <section className="tv-player" aria-label="Reproductor">
          <button data-nav className="btn btn-back" onClick={closePlayer}>
            ← Volver
          </button>
          <h2>{playing.title}</h2>
          {unavailable ? (
            <p className="tv-unavailable" role="alert">
              {UNAVAILABLE_MSG}
            </p>
          ) : null}
          <video
            ref={videoRef}
            data-nav
            controls
            preload="metadata"
            src={unavailable ? undefined : `/api/play/${encodeURIComponent(playing.versionId)}`}
          />
        </section>
      ) : paused ? null : (
        <section aria-label="Catálogo">
          <div className="tv-topics" role="group" aria-label="Temas">
            {TOPICS.map((t) => (
              <button
                key={t}
                data-nav
                className={`btn btn-topic${topic === t ? " is-active" : ""}`}
                aria-pressed={topic === t}
                onClick={() => setTopic(t)}
              >
                {t}
              </button>
            ))}
          </div>
          {items === null ? (
            <p className="tv-empty" role="status">Cargando videos…</p>
          ) : visible.length === 0 ? (
            <div className="tv-empty">
              <p>Todavía no hay videos aprobados.</p>
              <button data-nav className="btn btn-company" onClick={() => setOverlay("confirm")}>
                Pedir ayuda
              </button>
            </div>
          ) : (
            <ul className="tv-grid">
              {visible.map((it) => (
                <li key={it.versionId}>
                  <button
                    data-nav
                    className={`card${recommended === it.versionId ? " is-recommended" : ""}`}
                    onClick={() => open(it)}
                  >
                    <span className="card-art" data-topic={it.topics[0] ?? ""} aria-hidden="true">
                      <span className="card-glyph">{ART[it.topics[0] ?? ""] ?? "★"}</span>
                    </span>
                    {recommended === it.versionId ? <span className="badge">Recomendado</span> : null}
                    <span className="card-title">{it.title}</span>
                    <span className="card-blurb">{it.blurb}</span>
                    <span className="card-topics">{it.topics.join(" · ")}</span>
                    <span className="card-cta">▶ Ver</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {paused ? (
        <section className="tv-pause" role="alert" aria-label="Pausa del guía">
          <p className="tv-pause-kicker">El guía se detuvo</p>
          <p className="tv-pause-msg">{PAUSE_MSG}</p>
          <div className="tv-row">
            <button data-nav className="btn btn-company" onClick={() => setOverlay("confirm")}>
              Quiero que me acompañes
            </button>
            <button data-nav className="btn btn-blue" onClick={() => setOverlay("phrase")}>
              Mostrar la frase en persona
            </button>
            <button data-nav className="btn btn-plain" onClick={exitGuide}>
              Salir
            </button>
          </div>
          <div className="tv-row tv-turns" aria-label="Turnos del guion">
            {turns.map((t) => (
              <button key={t.id} data-nav className="btn btn-turn" onClick={() => sendTurn(t.id)}>
                «{t.text}»
              </button>
            ))}
          </div>
          {sourceLabel ? <span className="tag">{sourceLabel}</span> : null}
        </section>
      ) : (
        <section className="tv-guide" aria-label="Guía">
          <h2>
            Guía {sourceLabel ? <span className="tag">{sourceLabel}</span> : null}
          </h2>
          <div className="tv-row tv-turns">
            {turns.map((t) => (
              <button key={t.id} data-nav className="btn btn-turn" onClick={() => sendTurn(t.id)}>
                «{t.text}»
              </button>
            ))}
          </div>
          {reply ? (
            <div className="tv-reply" aria-live="polite">
              <p>{reply.message}</p>
              {reply.action === "RECOMMEND" && reply.versionId ? (
                (() => {
                  const it = (items ?? []).find((i) => i.versionId === reply.versionId);
                  return it ? (
                    <button data-nav className="btn btn-green" onClick={() => open(it)}>
                      ▶ Ver «{it.title}»
                    </button>
                  ) : null;
                })()
              ) : null}
              {reply.action === "OFFER_PERMISSION" ? (
                <>
                  <p>El video sigue bloqueado hasta que tu tutor lo apruebe.</p>
                  <button data-nav className="btn btn-yellow" onClick={() => askPermission(PENDING_VERSION)}>
                    Pedir permiso
                  </button>
                  {permissionNote ? <p className="note">{permissionNote}</p> : null}
                </>
              ) : null}
            </div>
          ) : null}
        </section>
      )}

      {overlay ? (
        <div className="tv-overlay" role="dialog" aria-modal="true" aria-label="Pedir compañía">
          <div className="tv-dialog">
            {overlay === "confirm" ? (
              <>
                <p>
                  Se enviará a tu tutor: «{COMPANY_PHRASE}»
                </p>
                <div className="tv-row">
                  <button data-nav autoFocus className="btn btn-green" disabled={busy} onClick={confirmCompany}>
                    Confirmar
                  </button>
                  <button data-nav className="btn btn-blue" onClick={() => setOverlay("phrase")}>
                    Mostrar la frase en persona
                  </button>
                  <button data-nav className="btn btn-plain" onClick={() => setOverlay(null)}>
                    Cancelar
                  </button>
                </div>
              </>
            ) : overlay === "sent" ? (
              <>
                <p>{sentNote}</p>
                <button data-nav autoFocus className="btn btn-plain" onClick={() => setOverlay(null)}>
                  Volver
                </button>
              </>
            ) : (
              <>
                <p className="tv-phrase">{COMPANY_PHRASE}</p>
                <button data-nav autoFocus className="btn btn-plain" onClick={() => setOverlay(null)}>
                  Volver
                </button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </main>
  );
}
