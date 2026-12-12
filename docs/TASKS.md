---
schema_version: 1
kind: spec
id: tasks
required_sections:
  - Tasks
---
## Tasks
- [x] T001: Preparar y comprobar el pitch | depends: - | accepts: AC-001, AC-002, AC-003 | files: docs/presentacion/Pitch.pptx, docs/presentacion/Pitch.pdf | class: impl
- [x] T002: Adaptar presentación y guion a SCP | depends: T001 | accepts: AC-004 | files: docs/presentacion/Pitch-SCP.pptx, docs/presentacion/Pitch-SCP.html, docs/presentacion/pitch-scp.md, docs/presentacion/reglas-pitch.md | class: impl
- [x] T003: Relato visual de Diip | depends: T002 | accepts: AC-005 | files: docs/presentacion/Diip.pptx, docs/presentacion/Diip.html, docs/presentacion/Diip.pdf, docs/presentacion/diip.md | class: impl
- [x] T004: Diip V2 con evidencia y diseño de dos decisiones, seguido de QA independiente | depends: T003 | accepts: AC-006, AC-007 | files: docs/presentacion/diip-v2/Diip.pptx, docs/presentacion/diip-v2/Diip.pdf, docs/presentacion/diip-v2/Diip.html, docs/presentacion/diip-v2/guion.md, docs/presentacion/diip-v2/fuentes.zip, docs/presentacion/diip-v2/vista.jpg | class: impl
- [x] T005: Definir tipos, datos de prueba y arranque local de la demo | depends: - | accepts: AC-008, AC-010 | files: demo/package.json, demo/catalog/types.ts, demo/catalog/fixtures.ts, demo/app/layout.tsx | class: impl
- [x] T006: Importar RSS y API con copia local de metadatos | depends: T005 | accepts: AC-008 | files: demo/scripts/import.ts, demo/catalog/candidates.json | class: impl
- [x] T007: Preparar clips propios y permisos de sesión por versión | depends: T005 | accepts: AC-009, AC-010 | files: demo/private, demo/server/session.ts, demo/app/api/catalog, demo/app/api/decision, demo/app/api/play | class: impl
- [x] T008: Construir revisión del tutor, previsualizar y mostrar invitación simulada sin contexto | depends: T006, T007 | accepts: AC-008, AC-009, AC-013 | files: demo/app/tutor, demo/app/api/preview | class: impl
- [x] T009: Integrar y probar Haiku con respuestas acotadas y modo local y validar acciones y mantener la pausa local | depends: T007 | accepts: AC-011, AC-013 | files: demo/server/guide.ts, demo/app/api/guide, demo/.env.example | class: impl
- [x] T010: Construir TV con navegación por teclado, guía y confirmación o cancelación de compañía | depends: T007 | accepts: AC-010, AC-011, AC-013 | files: demo/app/tv | class: impl
- [x] T011: Probar permisos, fallos, pausa, privacidad y confirmación con y sin red | depends: T008, T009, T010 | accepts: AC-008, AC-009, AC-010, AC-011, AC-012, AC-013 | files: demo/tests, demo/README.md | class: impl
- [ ] T012: Verificar cifras de uso de pantallas infantiles contra fuentes | depends: - | accepts: AC-014 | files: docs/evidencia/cifras-y-causalidad.md, docs/evidencia/cifras-y-causalidad.csv | class: research
- [ ] T013: Auditar coherencia del pitch con bases, Track 4, demo y evidencia | depends: - | accepts: AC-016 | files: docs/presentacion/diip-v2/guion.md | class: research
- [x] T014: Pulir diseño, copia y responsividad de la demo según sistema Diip V2 | depends: T008, T010 | accepts: AC-015 | files: demo/app/styles, demo/app/layout.tsx | class: impl
- [ ] T015: Guion automático de la demo, video de respaldo y bloque de demo en el pitch | depends: T014 | accepts: AC-017 | files: demo/scripts/autodemo.mjs, docs/presentacion/demo | class: impl
- [ ] T016: Passkey WebAuthn para el tutor además del PIN | depends: T008 | accepts: AC-018 | files: demo/server/passkey.ts, demo/app/api/passkey | class: impl
- [ ] T017: Chat libre con guardas locales para niño y tutor | depends: T009 | accepts: AC-019 | files: demo/server/chat.ts, demo/server/chat.test.ts, demo/app/api/chat | class: impl
- [ ] T018: Rediseño de layout TV y tutor según propuesta elegida (avance: jerarquía de `/tutor` y cierre de solicitudes; falta la TV) | depends: T014, T016, T017 | accepts: AC-020 | files: demo/app/tv, demo/app/tutor, demo/app/diip.css, demo/app/api/guide, demo/server/guide.ts | class: impl
