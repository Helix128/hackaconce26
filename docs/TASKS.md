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
- [ ] T004: Diip V2 con evidencia y diseño de dos decisiones, seguido de QA independiente | depends: T003 | accepts: AC-006, AC-007 | files: docs/presentacion/diip-v2/Diip.pptx, docs/presentacion/diip-v2/Diip.pdf, docs/presentacion/diip-v2/Diip.html, docs/presentacion/diip-v2/guion.md, docs/presentacion/diip-v2/fuentes.zip, docs/presentacion/diip-v2/vista.jpg | class: impl
- [ ] T005: Definir tipos, datos de prueba y arranque local de la demo | depends: - | accepts: AC-008, AC-010 | files: demo/package.json, demo/catalog/types.ts, demo/catalog/fixtures.ts, demo/app/layout.tsx | class: impl
- [ ] T006: Importar RSS y API con copia local de metadatos | depends: T005 | accepts: AC-008 | files: demo/scripts/import.ts, demo/catalog/candidates.json | class: impl
- [ ] T007: Preparar clips propios y permisos de sesión por versión | depends: T005 | accepts: AC-009, AC-010 | files: demo/private, demo/server/session.ts, demo/app/api/catalog, demo/app/api/decision, demo/app/api/play | class: impl
- [ ] T008: Construir revisión del tutor, previsualizar y mostrar invitación simulada sin contexto | depends: T006, T007 | accepts: AC-008, AC-009, AC-013 | files: demo/app/tutor, demo/app/api/preview | class: impl
- [ ] T009: Integrar y probar Haiku con respuestas acotadas y modo local y validar acciones y mantener la pausa local | depends: T007 | accepts: AC-011, AC-013 | files: demo/server/guide.ts, demo/app/api/guide, demo/.env.example | class: impl
- [ ] T010: Construir TV con navegación por teclado, guía y confirmación o cancelación de compañía | depends: T007 | accepts: AC-010, AC-011, AC-013 | files: demo/app/tv | class: impl
- [ ] T011: Probar permisos, fallos, pausa, privacidad y confirmación con y sin red | depends: T008, T009, T010 | accepts: AC-008, AC-009, AC-010, AC-011, AC-012, AC-013 | files: demo/tests, demo/README.md | class: impl
