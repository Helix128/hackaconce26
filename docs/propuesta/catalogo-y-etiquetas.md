# Catálogo comunitario por serie, episodio y escena

**Diseño propuesto para la demo.** La ficha de una serie permite descubrir capítulos. La ficha del capítulo explica qué contiene una versión específica. Las marcas de tiempo permiten comprobar una etiqueta sin tener que ver todo el capítulo.

## Tres referencias que resuelven problemas distintos

| Referencia | Qué existe | Qué tomaríamos para la propuesta |
|---|---|---|
| [The Kid Should See This](https://thekidshouldseethis.com/) | [Rion Nakaya selecciona los videos](https://thekidshouldseethis.com/About) y organiza colecciones para familias y educadores. [Open Culture](https://www.openculture.com/2023/02/watch-conservationists-moving-restoring-an-exquisite-ancient-greek-mosaic.html) recoge el ejemplo de una explicación del traslado de un mosaico | Una persona selecciona obras por su valor y añade contexto, una pregunta para ver juntos y un enlace al creador |
| [Letterboxd](https://support.letterboxd.com/hc/en-us/articles/15179274026639-How-do-tags-work) | Permite etiquetas libres en entradas, reseñas y listas | Navegación por etiquetas y colecciones. Usar vocabulario común para las evaluaciones comparables y moderar propuestas de etiquetas nuevas |
| [Rotten Tomatoes](https://www.rottentomatoes.com/about) | El Tomatometer informa qué proporción de reseñas profesionales es positiva. Puede quedar pendiente cuando faltan evaluaciones | Mostrar numerador, denominador y estado pendiente para cada hecho evaluado. La pregunta sería «¿oíste un portazo en ese tramo?» |

Son referencias de diseño. No implican que esas plataformas validen nuestra escala, compartan sus datos o permitan reutilizar sus videos. La integración con material de terceros exige verificar permisos.

## Una ficha que se pueda comprobar

Ejemplo ficticio · **La casa de las nubes · T1 E3 · doblaje latino · edición A · 10 minutos**.

- **Para descubrir.** Misterio suave, imaginación y cooperación. Una pregunta para compartir sería «¿cómo dibujarías una casa que flota?».
- **Para decidir.** En 05:32–05:40 se oye un portazo, aparece un fantasma y luego se ríe. Abrir el fragmento con unos segundos de contexto antes y después.
- **Para comprobar.** De 12 revisores de la escena, 9 confirmaron el portazo, 1 lo descartó y 2 no pudieron evaluar el audio. Entre quienes respondieron sí o no, 9 de 10 lo confirmaron (90 %). Hay una discrepancia factual para revisar. El porcentaje expresa acuerdo con la etiqueta y no predice miedo.
- **Para saber qué falta.** Si solo se han revisado 8 de los 10 minutos de audio, la cobertura de audio es 80 %. El episodio sigue pendiente para quien exige comprobar todo el audio, aunque las imágenes estén revisadas por completo.

## Cómo definir el estándar de evaluación

Primero registrar lo observable. Después pedir una apreciación opcional del adulto. El [semáforo familiar](criterios-familiares.md) se calcula aparte.

| Campo | Qué pregunta responde | Ejemplo |
|---|---|---|
| Etiqueta observable | ¿Qué aparece o se escucha? | portazo, araña, persecución, cambio brusco de luz, cooperación |
| Contexto | ¿Cómo empieza, cuánto dura y cómo termina? | Aparición repentina, ocho segundos, desenlace cómico |
| Corroboración | ¿El revisor comprobó esa etiqueta en ese intervalo? | Sí, no, no pude evaluar |
| Intensidad percibida | ¿Qué tensión transmite la puesta en escena según este adulto? | Escala ordenada de 1 a 5 con descripciones |
| Tema o interés | ¿Para qué colección podría servir? | dibujo, geometría, naturaleza |
| Preferencia privada | ¿Qué quiere hacer esta familia ante la etiqueta? | Permitir, consultar o evitar |

Como primera rúbrica de tensión para ensayar, 1 indica ausencia de tensión percibida, 2 un momento inquietante breve, 3 suspenso claro con alivio, 4 tensión sostenida y 5 tensión que el revisor percibe como extrema. Si no vio la escena, puede abstenerse. Cada dimensión requiere su propia pregunta. No aplicar la rúbrica de tensión a la presencia de arañas, al volumen o al valor educativo.

Antes de abrir la evaluación, dos integrantes etiquetan por separado los mismos clips sintéticos sin ver votos previos. Comparan dónde discreparon, afinan definiciones y repiten con clips distintos. Guardar la versión de la rúbrica. Si las definiciones cambian, reevaluar o separar las respuestas. No hay un mínimo de votos validado. Para la demo proponemos dos revisiones independientes por tramo y resolver discrepancias factuales antes de marcarlo como revisado.

## El problema del promedio

| Diez respuestas ficticias sobre tensión | Media | Mediana convencional | Distribución |
|---|---:|---:|---|
| 3, 3, 3, 3, 3, 3, 3, 3, 3, 3 | 3 | 3 | 100 % en nivel 3 |
| 1, 1, 1, 1, 1, 5, 5, 5, 5, 5 | 3 | 3 | 50 % en nivel 1 y 50 % en nivel 5. Nadie eligió 3 |

Mostrar primero la distribución y cuántas personas contestaron. En el segundo caso incluso la mediana calculada promediando las dos respuestas centrales oculta el desacuerdo. Las categorías ordenan percepciones y no garantizan que la distancia entre niveles sea uniforme. Para resolver dudas, enseñar la escena y su contexto.

Una etiqueta confirmada en diez segundos de un episodio de veinte minutos ocupa el 0,83 % de su duración (10 / 1.200). Si la familia decidió evitar esa etiqueta, el episodio se excluye aunque el resto cumpla sus preferencias. Tampoco se puede compensar una exclusión general con votos positivos.

## Cómo guardar los datos

| Registro | Campos mínimos y relación |
|---|---|
| Serie | Identificador, título y colecciones editoriales |
| Episodio | Identificador, serie, temporada, número y título |
| Versión | Episodio, montaje, idioma, pista de audio, duración y referencia al material autorizado |
| Etiqueta | Identificador estable, nombre, dimensión, definición, ejemplos y versión de la rúbrica |
| Evento | Versión del video, inicio y fin, etiqueta, origen humano o automático, contexto y estado |
| Evaluación | Evento, revisor adulto seudónimo, respuesta, intensidad opcional, versión de rúbrica y fecha. Un voto vigente por revisor y evento |
| Cobertura | Versión, criterio, revisor e intervalos que comprobó, incluidos tramos sin eventos |
| Permiso familiar | Almacenado aparte. Versión aprobada, reglas aplicadas, alcance y vigencia. Sin opiniones ni historial infantil en el catálogo público |

**Cobertura.** Contar una sola vez cada segundo revisado para el criterio. Si una persona revisa de 0 a 6 minutos y otra de 4 a 8, la unión cubre 8 minutos y solo 2 tienen doble revisión. Informar ambas coberturas. Un análisis automático no cuenta como revisión humana.

**Resumen de serie.** Si 4 de 12 episodios tienen revisión completa y 2 de esos 4 contienen portazos, mostrar «2 de 4 revisados con portazos, 8 por revisar». No extender un permiso del episodio a toda una serie ni afirmar que los otros ocho carecen de portazos.

**Actualizaciones.** Conservar la procedencia de la [detección automática](revision-comunitaria.md). Un doblaje nuevo reabre la revisión de audio. Un montaje nuevo invalida los tiempos anteriores. Una alerta grave retira la versión mientras se comprueba. El equipo usa solo material sintético permitido, por ejemplo una figura geométrica inesperada en un capítulo ficticio para probar la detección de un fragmento breve.
