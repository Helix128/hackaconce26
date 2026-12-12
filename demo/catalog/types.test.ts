import { test } from "node:test";
import assert from "node:assert/strict";
import { criteria, versions } from "./fixtures.ts";
import { isPlayable, versionStatus, type Decision } from "./types.ts";

const [evita, consulta] = criteria;
const byId = (id: string) => versions.find((v) => v.id === id)!;
const decide = (versionId: string, fileHash: string, verdict: Decision["verdict"]): Decision => ({
  versionId, fileHash, criterionId: "x", verdict, decidedAt: "2026-12-12T00:00:00Z",
});

test("misma marca, dos familias, dos estados distintos", () => {
  const v = byId("dino-paseo@1");
  assert.equal(versionStatus(v, evita).label, "Descartada");
  assert.equal(versionStatus(v, consulta).label, "Pendiente");
});

test("sin decisión no se reproduce nada", () => {
  for (const v of versions) for (const c of criteria) assert.equal(isPlayable(v, c), false);
});

test("aprobada se reproduce; con otra huella vuelve a pendiente", () => {
  const v = byId("huellas@1");
  assert.equal(isPlayable(v, consulta, decide(v.id, v.fileHash, "aprobada")), true);
  const changed = { ...v, fileHash: "sha256:otra" };
  const s = versionStatus(changed, consulta, decide(v.id, v.fileHash, "aprobada"));
  assert.equal(s.label, "Pendiente");
  assert.equal(isPlayable(changed, consulta, decide(v.id, v.fileHash, "aprobada")), false);
});

test("versión sin revisión completa no se puede aprobar", () => {
  const v = byId("dino-paseo@2");
  assert.equal(isPlayable(v, consulta, decide(v.id, v.fileHash, "aprobada")), false);
});

test("los identificadores de versión son únicos y las huellas distintas", () => {
  assert.equal(new Set(versions.map((v) => v.id)).size, versions.length);
  assert.equal(new Set(versions.map((v) => v.fileHash)).size, versions.length);
});
