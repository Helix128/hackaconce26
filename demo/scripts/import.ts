// Importador manual de metadatos públicos (T006, AC-008).
// Uso desde demo/: `node scripts/import.ts`. Solo fetch nativo, sin dependencias.
// Guarda título, identificador y enlace de procedencia. Nunca miniaturas, descripciones,
// comentarios ni embeds. Si una fuente falla se conserva su última copia válida.
import { readFileSync, writeFileSync } from "node:fs";
import type { Candidate, SourceId } from "../catalog/types.ts";

const OUT = new URL("../catalog/candidates.json", import.meta.url);
const TIMEOUT_MS = 8000;
const MAX_BYTES = 2 * 1024 * 1024;
const MAX_PER_SOURCE = 5;
const RSS_URL = "https://thekidshouldseethis.com/feed";
const NASA_TOPICS = ["dinosaur", "saturn"];

/** Descarga texto con timeout y tope de tamaño. */
export async function fetchText(url: string): Promise<string> {
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), headers: { "user-agent": "diip-demo-import" } });
  if (!res.ok || !res.body) throw new Error(`HTTP ${res.status} en ${url}`);
  const declared = Number(res.headers.get("content-length") ?? 0);
  if (declared > MAX_BYTES) throw new Error(`respuesta mayor a 2 MB en ${url}`);
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BYTES) {
      await reader.cancel();
      throw new Error(`respuesta mayor a 2 MB en ${url}`);
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

/** Texto plano: quita CDATA y etiquetas, decodifica entidades básicas, colapsa espacios. */
export function plain(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]*>/g, "")
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#039;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Heurística simple de "parece nombre personal" para títulos RSS:
 * 1) El título completo son 2–3 palabras que empiezan con mayúscula y sin dígitos
 *    (p. ej. "Jane Doe", "Ana María López").
 * 2) Empieza con dos palabras capitalizadas seguidas de posesivo ("Jane Doe's ...").
 * 3) Contiene una frase típica de perfil: "meet ", "interview with", " by " + Mayúscula.
 * 4) Tratamiento seguido de nombre ("Mister Rogers", "Dr. Ana") o inicial + apellido ("B. Smith").
 * Puede dar falsos positivos; preferimos descartar de más.
 */
export function looksLikePersonalName(title: string): boolean {
  const words = title.replace(/[^\p{L}\p{N}' -]/gu, "").split(/\s+/).filter(Boolean);
  if (words.length >= 2 && words.length <= 3 && !/\d/.test(title) && words.every((w) => /^\p{Lu}/u.test(w))) return true;
  if (/^\p{Lu}\p{Ll}+ \p{Lu}\p{Ll}+['’]s\b/u.test(title)) return true;
  if (/\b(meet|interview with)\b/i.test(title) || /\bby \p{Lu}\p{Ll}+ \p{Lu}/u.test(title)) return true;
  if (/\b(Mister|Mr|Mrs|Ms|Miss|Dr|Sir|Dame)\.?\s+\p{Lu}/u.test(title)) return true;
  if (/(^|\s)\p{Lu}\.\s?\p{Lu}\p{Ll}+/u.test(title)) return true;
  return false;
}

const tag = (xml: string, name: string): string => {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return m ? plain(m[1]) : "";
};

export function parseRss(xml: string, fetchedAt: string): Candidate[] {
  const out: Candidate[] = [];
  for (const m of xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)) {
    const item = m[0];
    const title = tag(item, "title");
    const url = tag(item, "link");
    const guid = tag(item, "guid") || url;
    if (!title || !guid || !url.startsWith("https://") || looksLikePersonalName(title)) continue;
    out.push({ source: "tkss-rss", sourceItemId: guid, title, url, fetchedAt, reviewStatus: "Falta revisar", isExample: false });
  }
  return out;
}

export function parseNasa(json: string, fetchedAt: string): Candidate[] {
  const data = JSON.parse(json) as { collection?: { items?: { data?: { nasa_id?: string; title?: string }[] }[] } };
  const out: Candidate[] = [];
  for (const it of data.collection?.items ?? []) {
    const d = it.data?.[0];
    const id = d?.nasa_id ? plain(d.nasa_id) : "";
    const title = d?.title ? plain(d.title) : "";
    if (!id || !title) continue;
    out.push({
      source: "nasa-images",
      sourceItemId: id,
      title,
      url: `https://images.nasa.gov/details/${encodeURIComponent(id)}`,
      fetchedAt,
      reviewStatus: "Falta revisar",
      isExample: false,
    });
  }
  return out;
}

/** Elimina duplicados por fuente+id y limita a MAX_PER_SOURCE por fuente. */
export function dedupe(list: Candidate[]): Candidate[] {
  const seen = new Set<string>();
  const count: Record<string, number> = {};
  return list.filter((c) => {
    const key = `${c.source}:${c.sourceItemId}`;
    if (seen.has(key) || (count[c.source] ?? 0) >= MAX_PER_SOURCE) return false;
    seen.add(key);
    count[c.source] = (count[c.source] ?? 0) + 1;
    return true;
  });
}

function readPrevious(): Candidate[] {
  try {
    const prev = JSON.parse(readFileSync(OUT, "utf8"));
    return Array.isArray(prev) ? (prev as Candidate[]) : [];
  } catch {
    return [];
  }
}

async function importSource(source: SourceId, fetchedAt: string): Promise<Candidate[]> {
  if (source === "tkss-rss") return parseRss(await fetchText(RSS_URL), fetchedAt);
  const all: Candidate[] = [];
  for (const q of NASA_TOPICS) {
    const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(q)}&media_type=video&page_size=5`;
    all.push(...parseNasa(await fetchText(url), fetchedAt));
  }
  return all;
}

async function main(): Promise<void> {
  const previous = readPrevious();
  const fetchedAt = new Date().toISOString();
  const result: Candidate[] = [];
  for (const source of ["tkss-rss", "nasa-images"] as SourceId[]) {
    try {
      const fresh = dedupe(await importSource(source, fetchedAt));
      if (fresh.length === 0) throw new Error("sin entradas válidas");
      result.push(...fresh);
      console.log(`${source}: ${fresh.length} fichas`);
    } catch (err) {
      const kept = previous.filter((c) => c.source === source && !c.isExample);
      console.error(`${source}: falló (${(err as Error).message}); se conservan ${kept.length} fichas previas`);
      result.push(...kept);
    }
  }
  writeFileSync(OUT, JSON.stringify(dedupe(result), null, 2) + "\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await main();
}
