// Catálogo local de fichas importadas (AC-008). Se lee sin red desde candidates.json;
// si está vacío se usan las fichas de ejemplo. Solo se muestran en la bandeja del tutor.
import data from "./candidates.json" with { type: "json" };
import { exampleCandidates } from "./fixtures.ts";
import type { Candidate } from "./types.ts";

export function loadCandidates(): Candidate[] {
  const list = data as Candidate[];
  return Array.isArray(list) && list.length > 0 ? list : exampleCandidates;
}
