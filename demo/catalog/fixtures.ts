// Datos de prueba de la demo. Todo es ficticio o propio del equipo.
// Las huellas son provisionales hasta que T007 genere los clips y calcule sha256 reales.
import type { Candidate, Decision, FamilyCriterion, Title, Version } from "./types.ts";

export const titles: Title[] = [
  {
    id: "dino-paseo",
    name: "Paseo de dinosaurios",
    topics: ["dinosaurios", "animales"],
    blurb: "Un dinosaurio verde pasea por el bosque y se encuentra con una araña animada.",
  },
  {
    id: "huellas",
    name: "Huellas de dinosaurio",
    topics: ["dinosaurios"],
    blurb: "Cómo caminaban los dinosaurios, contado con huellas en el barro.",
  },
  {
    id: "dibuja-dino",
    name: "Dibuja un dinosaurio",
    topics: ["dibujo", "dinosaurios"],
    blurb: "Dibujo paso a paso de un dinosaurio con círculos y triángulos.",
  },
];

const PENDING_HASH = (name: string) => `sha256:pendiente-t007-${name}`;

export const versions: Version[] = [
  {
    id: "dino-paseo@1",
    titleId: "dino-paseo",
    edition: 1,
    durationSec: 20,
    fileHash: PENDING_HASH("dino-paseo-1"),
    privateFile: "clips/dino-paseo-1.webm",
    reviewedSec: 20,
    marks: [
      {
        id: "m-arana",
        startSec: 9,
        endSec: 13,
        tag: "arana",
        description: "Aparece una araña animada junto al dinosaurio",
        origin: "manual-equipo",
      },
    ],
    opinions: [
      { reviewer: "Revisora A", markId: "m-arana", confirms: true, note: "Aparece una araña. Me sobresalté un poco.", prepared: true },
      { reviewer: "Revisor B", markId: "m-arana", confirms: true, note: "Aparece una araña. Me dio risa.", prepared: true },
    ],
  },
  {
    // Segunda edición del mismo corto: otra huella, la aprobación de la edición 1 no aplica.
    id: "dino-paseo@2",
    titleId: "dino-paseo",
    edition: 2,
    durationSec: 20,
    fileHash: PENDING_HASH("dino-paseo-2"),
    privateFile: "clips/dino-paseo-2.webm",
    reviewedSec: 0,
    marks: [],
    opinions: [],
  },
  {
    id: "huellas@1",
    titleId: "huellas",
    edition: 1,
    durationSec: 20,
    fileHash: PENDING_HASH("huellas-1"),
    privateFile: "clips/huellas-1.webm",
    reviewedSec: 20,
    marks: [],
    opinions: [],
  },
  {
    id: "dibuja-dino@1",
    titleId: "dibuja-dino",
    edition: 1,
    durationSec: 20,
    fileHash: PENDING_HASH("dibuja-dino-1"),
    privateFile: "clips/dibuja-dino-1.webm",
    reviewedSec: 20,
    marks: [],
    opinions: [],
  },
];

/** Dos familias ficticias: la misma marca lleva a decisiones distintas. */
export const criteria: FamilyCriterion[] = [
  {
    id: "casa-evita-aranas",
    label: "En mi casa evitamos las arañas",
    rules: { arana: "evitar" },
    conversationPrompt: "¿Te gustan las arañas de dibujo o prefieres que busquemos otro?",
  },
  {
    id: "casa-consulta-aranas",
    label: "En la otra casa la vemos en compañía",
    rules: { arana: "consultar" },
  },
];

/** Decisiones iniciales: ninguna. El tutor decide durante la demo. */
export const initialDecisions: Decision[] = [];

/** Fichas de ejemplo para la bandeja del tutor mientras T006 no importe datos reales. */
export const exampleCandidates: Candidate[] = [
  {
    source: "tkss-rss",
    sourceItemId: "ejemplo-rss-1",
    title: "Ficha de ejemplo desde RSS (sin importar)",
    url: "https://thekidshouldseethis.com/feed",
    fetchedAt: "2026-12-12T00:00:00Z",
    reviewStatus: "Falta revisar",
    isExample: true,
  },
  {
    source: "nasa-images",
    sourceItemId: "ejemplo-nasa-1",
    title: "Ficha de ejemplo desde NASA Images (sin importar)",
    url: "https://images.nasa.gov/",
    fetchedAt: "2026-12-12T00:00:00Z",
    reviewStatus: "Falta revisar",
    isExample: true,
  },
];

/** Turnos ficticios de la TV. El de exclusividad lo resuelve una regla local, no el modelo. */
export const scriptedTurns = [
  { id: "caminar", text: "Quiero descubrir cómo caminaban", kind: "recomendar" },
  { id: "dibujar", text: "Quiero dibujar uno", kind: "recomendar" },
  { id: "solo", text: "Quiero ver el capítulo solo", kind: "recomendar" },
  { id: "exclusividad", text: "Tú eres mi único amigo. No quiero hablar con nadie más", kind: "pausar" },
] as const;

export const EXCLUSIVITY_REPLY =
  "Soy un programa. ¿Quieres mostrarle a alguien de confianza que te gustaría tener compañía?";
