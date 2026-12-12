---
schema_version: 1
kind: spec
id: prd
required_sections:
  - Objective
  - Scope
  - Out of Scope
  - User Stories
  - Edge Cases
  - Acceptance Criteria
---
## Objective
Preparar «¿Qué ve mi hijo?» para Hackaconce.
## Scope
Siete láminas con notas para 180 s tentativos, incluidos 45 s de demo externa.
## Out of Scope
Construir la demo, fijar marca y afirmar resultados.
## User Stories
Como expositor quiero explicar cómo un niño elige con ayuda de sus padres.
## Edge Cases
Excluir episodios con ficha incompleta. Prever una explicación si falla la demo.
## Acceptance Criteria
- AC-001: PPTX de siete láminas en el orden pedido, notas con tiempos y espacio de demo en la quinta.
- AC-002: Blanco, Arial negra de al menos 16 pt, diagramas SVG, televisor Three.js e intereses diversos. Máximo una fuente APA gris de 16 pt por lámina.
- AC-003: Explicar roles, objetivo familiar, selección y límites. Verificar el dato con [CNTV (2019, p. 16)](https://cntv.cl/wp-content/uploads/2020/10/nin__os_y_consumo_audiovisual.pdf#page=16).
Orden de AC-001: portada, niños como usuarios y padres como clientes, dificultad, objetivo, propuesta con demo externa, exclusión por ficha incompleta y cierre.
Paleta de AC-002: #E63946, #1E88E5, #43A047, #FFD60A, #FF6FAE. Referencias APA 7.

### Versión SCP independiente de la V1
- AC-004: Siete láminas con notas, HTML, guion y resumen del aviso. Situación hasta 0:45, propuesta con caso hasta 2:15 y cierre antes de 3:00. Sin camino elegido ni demo disponible. La versión SCP reemplaza la reserva de demo y la paleta de la V1 por el caso aplicado y Señal nocturna provisional.
- AC-005: Diip para padres. Siete escenas SCP desde la perspectiva del adulto, con marcas para revisar un episodio sintético, renders Three.js y formas SDF, legibilidad y notas. El HTML ilustra la propuesta sin afirmar que exista una demo.
- AC-006: Versión Diip V2 en siete láminas SCP con guion y notas, 67,7 % contextualizado (CNTV 2023, pp. 3 y 16), caso ficticio de la araña, catálogo por versión, revisión comunitaria, dos criterios familiares y límites. Evidencia experimental solo de respaldo.
- AC-007: Preservar el sistema gráfico de Diip. Iterar renders Three.js, shader SDF y SVG. Validar PowerPoint, PDF y HTML sin conexión, legibilidad, tiempos y fuentes. Mantener la versión anterior.

### Demo web de Diip · alcance independiente del pitch

[Plan y decisiones de la demo](validacion/plan-demo-web.md). Como tutor quiero revisar solo la escena relevante y decidir por versión. Como niño quiero elegir entre títulos permitidos y pedir compañía. Sin cuentas, sin perfiles ni conversaciones reales. Fuera de alcance quedan la publicación abierta, el análisis automático de video y la moderación en producción.

- AC-008: Importar metadatos públicos con procedencia de dos fuentes. Las fichas incompletas solo aparecen en la bandeja del tutor. El catálogo local funciona sin red.
- AC-009: Revisar una marca sobre un clip propio, comparar dos opiniones simuladas y decidir. Dos criterios familiares producen decisiones distintas sobre la misma versión. Cambiarla invalida la aprobación.
- AC-010: Dos vistas sin login en el mismo navegador. Solo se reproducen versiones aprobadas. El servidor rechaza acceso directo sin permiso y cambios desde la vista infantil sin autorización del tutor.
- AC-011: Haiku 4.5 por servidor recomienda entre opciones aprobadas ante una petición ficticia. Si falla, quedan botones. Ante exclusividad del guion se pausa en ese turno y se ofrece compañía humana. Sin clave en cliente ni historial.
- AC-012: Ensayar el recorrido de 45 s con red y sin ella, distinguir datos importados, ejemplos y respuestas en vivo, y registrar resultados y fallos.
- AC-013: Aplicar la [decisión del Track 4](propuesta/decision-track-4.md). Pausar sin esperar al modelo ante exclusividad guionizada. Solo la confirmación en TV genera una invitación simulada idéntica desde navegación normal o pausa. Cancelar o salir no genera avisos. Sin puntajes, perfiles ni contexto en el panel.

### Cierre de entrega · 2026-12-12

- AC-014: Verificar contra la fuente original cada cifra de uso de pantallas y contexto audiovisual infantil citada en evidencia y pitch: valor, población, denominador, página y enlace. Corregir solo lo confirmado e indicar las fuentes no disponibles.
- AC-015: Pulir `/tutor` y `/tv` con el sistema gráfico de Diip V2 (#8398ee, #ffce35, #c4ceea, fondo #030921, DM Sans) como manual de marca de facto, copia de interfaz sin muletillas de IA, accesibilidad y respuesta de 375 px a 1920 px. Sin cambiar permisos ni reglas del servidor.
- AC-016: El guion y las láminas coinciden con bases, reglas del pitch, Track 4, la demo realmente construida y la evidencia verificada.
- AC-017: Demo autoconducida. Un script recorre la plataforma real (tutor → TV → pausa por exclusividad) sin intervención y graba un video de respaldo de hasta dos minutos. El pitch reserva el bloque central para la demo en vivo y usa el video si la demo falla.
- AC-018: El tutor desbloquea con PIN o con passkey WebAuthn (huella, Face ID o Windows Hello del propio dispositivo) registrada en la sesión. La biometría no sale del dispositivo; el servidor verifica desafío, origen y firma. Sin reconocimiento facial por webcam.
- AC-019: Chat real con guardas. El niño escribe libremente en la TV y el tutor conversa con el guía sobre el catálogo. Una regla local revisa cada mensaje del niño antes del modelo y pausa ante exclusividad o insistencia, incluso sin red. Haiku solo recomienda versiones aprobadas y responde texto breve filtrado. Sin historial en servidor ni registros. Se declara que la detección de lenguaje libre es aproximada.
- AC-020: Rediseño de `/tv` como app de TV moderna y de `/tutor` como app móvil y de escritorio, elegido entre propuestas de impeccable.
  - Primer avance en `/tutor` (jerarquía de información): arriba, una bandeja con lo que pidió el niño. Compañía se cierra con «Ya voy». Permisos se resuelven con «Permitir» (aprueba la versión con el criterio activo y exige revisión completa) o «Ahora no» (solo cierra la solicitud, no descarta el video). Las versiones se agrupan en «Por decidir» y «En la TV» (con «Quitar de la TV»). Descartadas, criterio familiar, herramientas de ensayo y fichas importadas van plegadas. Cerrar una solicitud no guarda historial ni contexto. Sin métricas de uso ni intereses inferidos del niño.
