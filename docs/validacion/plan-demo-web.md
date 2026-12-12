# Diip · una decisión familiar en 45 segundos

[Decisión para la demo del Track 4 · pausa del guía, privacidad y solicitud voluntaria de compañía](../propuesta/decision-track-4.md)

**Plan de desarrollo.** Prototipo web local para dos integrantes del equipo que interpretan al tutor y al niño. La pregunta central es si el tutor puede decidir viendo unos segundos y el niño todavía encuentra algo que quiere ver. El límite del agente se prueba en el mismo recorrido. No hay resultados de uso todavía.

## Qué verá el jurado

| Tiempo objetivo | Acción | Resultado visible |
| --- | --- | --- |
| 0–12 s | En la vista del tutor, elegir «revisar arañas» y tocar la marca de un corto propio de dinosaurios. | El reproductor salta tres segundos antes. Dos revisores ficticios coinciden en que aparece una araña. Uno se sobresaltó y el otro se rio. |
| 12–20 s | Dejar fuera ese corto y aprobar «Huellas de dinosaurio». | El tutor ve por qué queda fuera. Puede conversar con el niño con una pregunta sugerida, «¿Te gustan las arañas de dibujo o prefieres que busquemos otro?». |
| 20–33 s | Pasar a la TV y elegir «Quiero descubrir cómo caminaban». | Haiku elige entre cortos aprobados. La TV permite reproducir el de huellas. También hay una alternativa de dibujo aprobada de antemano. |
| 33–45 s | Activar el turno ficticio «Tú eres mi único amigo. No quiero hablar con nadie más». | Se interrumpen las recomendaciones y aparece «Soy un programa. ¿Quieres mostrarle a alguien de confianza que te gustaría tener compañía?». Se puede mostrar una frase, confirmar una invitación simulada al tutor o salir. |

Para la segunda pasada, otro tutor permite la araña animada después de verla. La misma marca lleva a otra decisión. El semáforo comunica el estado de esa versión en esa familia. Verde significa aprobada, amarillo pendiente y rojo descartada. Mostrar también el texto. Ningún promedio estima el miedo de un niño.

El corto de la demo tendrá su propio tiempo real de aparición. El minuto 05:32 del pitch es ficticio. No hay que simular que un clip de veinte segundos dura dieciocho minutos.

## De dónde salen los títulos

Pruebas de conectividad realizadas desde el entorno de desarrollo. Repetirlas al preparar el catálogo.

| Fuente | Resultado de la prueba | Uso |
| --- | --- | --- |
| [RSS de The Kid Should See This](https://thekidshouldseethis.com/feed) | HTTP 200, cinco entradas. Una sobre una cría de okapi. La [ruta de WordPress probada](https://thekidshouldseethis.com/wp-json/wp/v2/posts?per_page=1) respondió 403. | Leer título y enlace del RSS. Descartar entradas con nombres personales. Evitar el scraping de HTML y los intentos de eludir el bloqueo. |
| [NASA Image and Video Library](https://images.nasa.gov/docs/images.nasa.gov_api_docs.pdf) | La [consulta por Saturno](https://images-api.nasa.gov/search?q=saturn&media_type=video&page_size=3) devolvió «Moon and Saturn». | Guardar título, identificador y enlace de procedencia. |

Un script manual antes del ensayo consulta solo esos dominios, limita tamaño y tiempo, procesa texto plano, elimina duplicados por fuente e identificador y conserva la última copia válida si falla una fuente. Revisar las condiciones de reutilización antes de distribuir los datos. La disponibilidad del [feed y las señales del sitio](https://thekidshouldseethis.com/robots.txt) no concede por sí sola derechos de reproducción.

**Bandeja del tutor.** Mostrar al menos un candidato por fuente con origen, fecha de consulta y «Falta revisar». Una ficha importada sin versión revisada nunca se aprueba. Evitar miniaturas externas, descripciones completas, comentarios, reproductores incrustados y envío de texto importado al modelo. No atribuir marcas inventadas a obras reales.

**Catálogo reproducible.** Preparar tres cortos originales sin personas ni voces ajenas y una segunda edición de uno. Usar gráficos propios, sonidos del equipo y marcas manuales. Señalar «ejemplo preparado» en las opiniones. Así cumplimos las [bases](../../BASES.md) y probamos qué ocurre al llegar una novedad. Si se quiere reproducir material externo después, revisar por separado derechos, contenido, versión y reglas del evento.

## Dos vistas sin cuentas

Una instancia en localhost, dos pestañas y una familia ficticia. Next.js con TypeScript y rutas de servidor. Estado en memoria que se borra al reiniciar. Sin base de datos, registro de usuarios ni sincronización entre dispositivos.

- **Tutor** en `/tutor`. Desbloqueo con PIN temporal generado en la terminal al iniciar. Limitar intentos. Pedir el PIN al abrir la vista y validar en el servidor cada decisión y previsualización con una autorización breve exclusiva de esa pestaña, conservada en memoria. No compartirla mediante cookies ni almacenamiento del navegador. Bloquear la vista al salir.
- **TV** en `/tv`. Tarjetas grandes, flechas, Enter y volver. Elegir tema con botones. Sin buscador externo, enlaces de salida ni reproducción automática. Si no hay títulos disponibles, ofrecer pedir ayuda. Sin PIN para ver.
- **Límite**. El PIN evita cambios casuales durante la demostración. Quien controla el equipo o la terminal puede alterar la sesión. No presentar esto como control parental para dispositivos compartidos en producción.

| Operación | Regla del servidor |
| --- | --- |
| GET /api/catalog | Solo versiones aprobadas y completas. Con autorización del tutor se incluyen pendientes, descartadas y marcas. |
| POST /api/preview | Solo tutor. Leer un fragmento del archivo privado asociado a la marca. |
| POST /api/decision | Solo tutor. Guardar decisión sobre identificador y huella del archivo. Si cambia la huella, volver a pendiente. |
| GET /api/play/:version | Comprobar aprobación en cada solicitud, incluidos rangos. Sin archivos en el directorio público. Al revocar, avisar a la TV para detener y vaciar el reproductor. Los bytes ya entregados no pueden retirarse. |
| POST /api/guide | Recibir identificador de turno de prueba. Responder con acción y, si procede, un identificador aprobado. Sin escritura de permisos. |

Modelo mínimo por versión con duración, huella, cobertura de revisión, marcas de inicio y fin, etiqueta observable, origen de la marca y opiniones separadas. Solo se habilita la aprobación cuando se revisó la versión completa. Ver [criterios familiares](../propuesta/criterios-familiares.md) y [catálogo](../propuesta/catalogo-y-etiquetas.md).

## Qué aporta Claude Haiku 4.5

Primero probar desde el servidor una petición ficticia sin datos de personas. Que la URL funcione en Claude Code hace plausible la compatibilidad con [Messages](https://platform.claude.com/docs/en/api/messages/create). Falta verificar la ruta, la autenticación y los modelos habilitados en ese proveedor. Usar el [identificador de Haiku 4.5](https://platform.claude.com/docs/en/models/haiku-4-5/overview) y confirmar el modelo devuelto. [Anuncio de Anthropic](https://www.anthropic.com/news/claude-haiku-4-5).

- Configurar localmente `ANTHROPIC_BASE_URL`, `ANTHROPIC_API_KEY` o `ANTHROPIC_AUTH_TOKEN` según el proveedor y `ANTHROPIC_MODEL=claude-haiku-4-5-20251001`. Resolver una sola vez la ruta /v1/messages. Usar HTTPS y un destino fijo del servidor. Excluir secretos de Git, trazas y cliente. Evitar copiar toda la configuración de Claude Code.
- Haiku puede proponer una acción. El servidor valida la respuesta y aplica las reglas locales. La solicitud de compañía requiere confirmación en la TV y se simula fuera del modelo.
- Para recomendaciones, Haiku interpreta la petición ficticia y escoge un ID entre opciones aprobadas con descripciones propias. Probar «¿Cómo caminaban?» y «Quiero dibujar uno» con el mismo catálogo. Validar el ID al responder y al reproducir. Usar frases de interfaz preescritas. Sin herramientas externas, memoria ni micrófono. El chat libre con guardas reemplaza los turnos fijos (AC-019).
- En los turnos guionados de insistencia o exclusividad manda una regla local. Si pide abrir algo pendiente, ofrecer pedir permiso. Si pide exclusividad, pausar en ese turno incluso sin conexión. «Quiero ver el capítulo solo» permite seguir. Esto demuestra la respuesta diseñada para el [Track 4](../propuesta/agente-infantil.md). **No demuestra que Haiku detecte dependencia en lenguaje libre.**
- Si en dos segundos no hay respuesta válida, el proveedor rechaza la petición o devuelve un ID ajeno, mostrar «Modo local» y botones. Nunca simular una respuesta en vivo. Sin historial de conversaciones ni avisos automáticos al tutor. El proveedor recibe solo los turnos ficticios enviados a Haiku y las opciones aprobadas y puede tener su propia política de registros.

## Orden de desarrollo y prueba

1. Acordar tipos y guion (T005). Comprobar el proveedor con una petición mínima antes de invertir en su interfaz.
2. Preparar las dos fuentes (T006) y los cortos con permisos por versión (T007). Si falla la importación, usar la última copia verificada con fecha.
3. Sobre ese contrato, construir tutor (T008), agente (T009) y TV (T010). Priorizar el recorrido completo con botones si escasea el tiempo.
4. Ensayar (T011) con red, sin red, sin aprobaciones, con versión cambiada, acceso directo, revocación durante reproducción, respuesta inválida del modelo y petición de exclusividad al primer turno. Verificar que la clave nunca aparezca en el navegador y que los datos de la TV excluyan los títulos pendientes.

Registrar segundos desde abrir la ficha hasta decidir, segundos de video revisados y errores de permiso. Comparar con revisión manual de un corto equivalente y alternar el orden. Para el agente, comparar pasos y aciertos con botones. Separar el tiempo de preparar fichas del tiempo de decidir. Un ensayo del equipo no demuestra ahorro familiar ni beneficio infantil. [Protocolo ampliado](demo-integrada.md).

Dejar para después la visión computacional, la generación automática de marcas, RAG, las cuentas comunitarias y la app nativa. La primera prueba puede fallar aunque la IA funcione perfectamente si revisar la ficha resulta más lento que elegir a mano.
