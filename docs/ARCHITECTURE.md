---
schema_version: 1
kind: spec
id: architecture
required_sections:
  - Stack
  - Directory Structure
  - Data Model
  - API/CLI Contracts
---
## Stack
PptxGenJS, SVG y Three.js en Chromium. Verificación con LibreOffice.
## Directory Structure
Entrega en docs/presentacion. Generación temporal fuera del repositorio.
## Data Model
Texto editable, imágenes incrustadas y notas por lámina. Episodios hipotéticos.
## API/CLI Contracts
Abrir Pitch.pptx sin red. Exportar mediante libreoffice --headless --convert-to pdf.
Versión SCP en docs/presentacion con efectos fijos en PPTX y Canvas en HTML autónomo.
Diip usa gráficos prerenderizados en PowerPoint y un visor HTML sin dependencias remotas.
Diip V2 se publica en docs/presentacion/diip-v2. Se separan producción visual y auditoría independiente con paquete Hypercoop. Los recursos de generación viajan en un ZIP.

## Demo web independiente

- Stack propuesto en `demo/` con Next.js, TypeScript y Node local. Dos pestañas, una sesión efímera en memoria, sin login. [Contrato detallado](validacion/plan-demo-web.md).
- `scripts/` genera un JSON local de candidatos. `catalog/` separa metadatos públicos de clips propios, marcas por versión y opiniones sintéticas. `server/` controla permisos, sesión y proveedor de IA.
- `/tutor` y `/tv` consumen las rutas de `app/api/`. El reproductor recibe bytes autorizados desde archivos privados. Haiku solo recibe opciones previamente filtradas y peticiones ficticias. La demo nunca depende de una descarga externa en vivo.
- [Decisión del Track 4](propuesta/decision-track-4.md). El servidor valida la acción de Haiku y mantiene la pausa aunque llegue una respuesta tardía. La TV solo puede simular `REQUEST_COMPANY` por confirmación explícita en un flujo separado de `/api/guide` y de los permisos de reproducción. El tutor cierra solicitudes con `DELETE /api/guide/company` y `DELETE /api/guide/permission` (solo con token, 401 sin él). Cerrar no aprueba nada: aprobar sigue siendo `POST /api/decision`, y el servidor valida la revisión completa.
