// Contrato de datos de la demo Diip.
// Metadatos públicos (importados) y clips propios (reproducibles) viven separados:
// una ficha importada nunca se reproduce ni se aprueba sin una versión revisada propia.

/** Fuentes públicas permitidas para importar metadatos (T006). */
export type SourceId = "tkss-rss" | "nasa-images";

/** Ficha importada: solo metadatos con procedencia. Aparece únicamente en la bandeja del tutor. */
export interface Candidate {
  source: SourceId;
  /** Identificador estable dentro de la fuente (guid RSS o nasa_id). */
  sourceItemId: string;
  title: string;
  /** Enlace de procedencia; nunca se incrusta ni se reproduce. */
  url: string;
  /** Fecha ISO de la consulta que trajo la ficha. */
  fetchedAt: string;
  /** Siempre "Falta revisar": sin versión revisada no hay aprobación posible. */
  reviewStatus: "Falta revisar";
  /** true si es un dato de ejemplo y no una importación real. */
  isExample: boolean;
}

/** Título del catálogo propio (cortos originales del equipo). */
export interface Title {
  id: string;
  name: string;
  /** Temas que la TV ofrece como botones. */
  topics: Topic[];
  /** Descripción propia; es lo único que se envía al modelo. */
  blurb: string;
}

export type Topic = "dinosaurios" | "dibujo" | "espacio" | "animales";

/** Etiqueta observable: describe lo que ocurre, no cómo reaccionará un niño. */
export type ObservableTag = "arana" | "sobresalto" | "portazo" | "oscuridad";

export interface Mark {
  id: string;
  startSec: number;
  endSec: number;
  tag: ObservableTag;
  /** Texto breve que ve el tutor. */
  description: string;
  /** Origen de la marca. En la demo todas son manuales del equipo. */
  origin: "manual-equipo";
}

/** Opinión simulada de un revisor adulto. Siempre se muestra como ejemplo preparado. */
export interface Opinion {
  reviewer: string;
  markId: string;
  confirms: boolean;
  note: string;
  prepared: true;
}

/** Versión concreta de un archivo. Cambiar el archivo crea otra huella y anula aprobaciones. */
export interface Version {
  id: string;
  titleId: string;
  /** Número de edición del corto (1, 2…). */
  edition: number;
  durationSec: number;
  /** Huella del archivo privado (sha256). T007 la calcula sobre el clip real. */
  fileHash: string;
  /** Ruta relativa dentro de demo/private; nunca en public/. */
  privateFile: string;
  /** Segundos revisados por humanos. Solo con revisión completa se habilita aprobar. */
  reviewedSec: number;
  marks: Mark[];
  opinions: Opinion[];
}

/** Qué hace una familia ante una etiqueta. */
export type TagRule = "evitar" | "consultar" | "permitir";

export interface FamilyCriterion {
  id: string;
  label: string;
  rules: Partial<Record<ObservableTag, TagRule>>;
  /** Pregunta sugerida para conversar con el niño cuando se deja algo fuera. */
  conversationPrompt?: string;
}

/** Decisión del tutor sobre una versión exacta (id + huella). */
export interface Decision {
  versionId: string;
  fileHash: string;
  criterionId: string;
  verdict: "aprobada" | "descartada";
  decidedAt: string;
}

/** Semáforo por versión y familia. Siempre se muestra con texto, nunca solo color. */
export type Light = "verde" | "amarillo" | "rojo";

export interface VersionStatus {
  light: Light;
  /** Estado textual visible: "Aprobada", "Pendiente" o "Descartada". */
  label: "Aprobada" | "Pendiente" | "Descartada";
  reason: string;
}

export const isFullyReviewed = (v: Version): boolean => v.durationSec > 0 && v.reviewedSec >= v.durationSec;

/**
 * Estado de una versión para una familia.
 * Reglas: sin revisión completa → pendiente. Decisión con otra huella → pendiente.
 * Decisión vigente manda. Sin decisión, una etiqueta "evitar" → descartada sugerida;
 * "consultar" o sin regla → pendiente hasta que el tutor decida.
 */
export function versionStatus(
  v: Version,
  criterion: FamilyCriterion,
  decision?: Decision,
): VersionStatus {
  if (!isFullyReviewed(v)) {
    return { light: "amarillo", label: "Pendiente", reason: "Falta revisar la versión completa" };
  }
  // Una decisión vale solo para su familia y su versión; las demás se ignoran.
  if (decision && decision.versionId === v.id && decision.criterionId === criterion.id) {
    if (decision.fileHash !== v.fileHash) {
      return { light: "amarillo", label: "Pendiente", reason: "Cambió la versión; hay que revisarla de nuevo" };
    }
    return decision.verdict === "aprobada"
      ? { light: "verde", label: "Aprobada", reason: "Aprobada por el tutor para esta versión" }
      : { light: "rojo", label: "Descartada", reason: "Descartada por el tutor" };
  }
  const avoided = v.marks.find((m) => criterion.rules[m.tag] === "evitar");
  if (avoided) {
    return { light: "rojo", label: "Descartada", reason: `Marcaste evitar: ${avoided.description}` };
  }
  return { light: "amarillo", label: "Pendiente", reason: "Esperando decisión del tutor" };
}

/** Solo una versión aprobada y vigente puede reproducirse o enviarse a la TV. */
export const isPlayable = (v: Version, criterion: FamilyCriterion, decision?: Decision): boolean =>
  versionStatus(v, criterion, decision).label === "Aprobada";
