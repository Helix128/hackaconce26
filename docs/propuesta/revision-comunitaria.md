# ¿Quién revisa el capítulo antes de que lo vea la familia?

**Propuesta por probar.** Un adulto podría ver solo los momentos que le preocupan y aprovechar lo que otras personas ya revisaron. El trabajo de revisar sigue existiendo. Para saber si vale la pena hay que contar también el tiempo de los revisores.

Para registrar y resumir cada evaluación, consultar el [estándar propuesto de etiquetas y cobertura](catalogo-y-etiquetas.md). Para aplicar las reglas de cada hogar, consultar [permisos y semáforo familiar](criterios-familiares.md).

## Una decisión en el teléfono

Una persona cuidadora busca dinosaurios. Quiere evitar arañas y prefiere revisar los ruidos repentinos. Marca esas reglas para la sesión sin registrar a quién le molestan ni por qué. Ve esta ficha ficticia de un episodio de 18 minutos.

| Intervalo | Qué se marcó | Qué corroboraron los revisores |
| --- | --- | --- |
| 02:14–02:17 | Aumento brusco de volumen | 3 de 3 oyeron un rugido |
| 05:32–05:48 | Posible araña | 2 de 2 vieron una araña animada. Discrepan sobre si asusta |
| 09:41–09:44 | Cambios rápidos de luminosidad | Pendiente de revisión |
| 12:10–12:55 | Explicación sobre fósiles | 2 de 2 confirmaron el tema |

Puede descartar el episodio por la araña sin abrirlo. Si prefiere verlo, toca la marca y reproduce unos segundos antes y después. La araña entra de golpe, ocupa la pantalla y empieza a cantar. Una persona la encontró simpática y otra se sobresaltó. Ambas lecturas caben en la ficha.

La familia puede **aprobar esa versión**, **descartarla** o **dejarla pendiente**. Si falta revisar un criterio requerido, el episodio queda fuera de las sugerencias automáticas. El adulto puede completar la revisión antes de decidir. El niño elige entre las opciones aprobadas. Compartir una lista con otra casa requiere que la familia anfitriona elija usarla.

## Cómo construir la línea de tiempo

1. Identificar episodio, edición, idioma, pista de audio y duración. Procesar solo material propio o autorizado. Un doblaje puede cambiar el sonido y un montaje puede desplazar las marcas. Reutilizar resultados solo para la versión correspondiente.
2. Generar intervalos candidatos con métodos clásicos y modelos especializados. Agrupar avisos que se superponen sin borrar el origen de cada señal.
3. Permitir que revisores adultos corrijan intervalos, añadan eventos omitidos y marquen los tramos que efectivamente vieron. Incluir etiquetas positivas como cooperación o curiosidad científica.
4. Publicar por evento el intervalo, la descripción observable, el método de detección, las confirmaciones, las discrepancias y el estado de revisión. Mostrar por separado cuánto del episodio se revisó para cada criterio.
5. Aplicar las reglas familiares en privado. Una preferencia por evitar serpientes no requiere inferir una fobia. La comunidad no recibe información sobre qué familia consultó la marca.

### Qué puede aportar cada método

| Señal | Método candidato | Límite de interpretación |
| --- | --- | --- |
| Ruido repentino o silencio seguido de golpe | Comparar picos y nivel RMS por ventana con el tramo anterior mediante [FFmpeg astats](https://ffmpeg.org/ffmpeg-filters.html#astats) | El nivel de la pista no indica el volumen real en la habitación |
| Cambios de color, saturación, contraste o luz | Comparar histogramas y luminancia entre fotogramas. Medir repetición y área afectada | Una transición de día a noche también produce cambios grandes |
| Ritmo de edición | Contar cortes por intervalo con [PySceneDetect](https://www.scenedetect.com/docs/latest/api/detectors.html) | Un corte rápido por sí solo no demuestra daño |
| Movimiento de cámara o personajes | Probar [flujo óptico de OpenCV](https://docs.opencv.org/4.x/d4/dee/tutorial_optical_flow.html) | Una panorámica puede mover casi toda la imagen |
| Arañas, serpientes u otros objetos | Probar [Grounding DINO](https://arxiv.org/abs/2303.05499) con etiquetas concretas y comparar con un detector YOLO | Evaluar dibujos animados aparte. Una aparición breve puede quedar entre muestras |

Para otra etapa quedan el análisis de frecuencias agudas, la clasificación de sonidos con YAMNet, OCR para texto en pantalla, transcripción con Whisper y revisión multimodal de contexto. Antes de añadirlos habría que demostrar qué decisión mejora cada uno. Los métodos de la tabla son candidatos. Ninguno se ha evaluado aquí.

**La ficha no certifica seguridad médica ante destellos ni predice la reacción de un niño.** Tampoco da un porcentaje global de seguridad. Un dato ausente, un intervalo sin revisar y un evento descartado después de revisarlo deben verse distintos.

## Cuándo confiar en la comunidad

- Al inicio, el equipo prepara un catálogo sintético pequeño. Cada revisor marca lo que vio antes de conocer los votos ajenos. Registrar una respuesta por persona y evento, admitir correcciones y conservar el motivo del cambio.
- Separar la pregunta «¿aparece una araña?» de «¿cómo se presenta?». Mostrar el número de respuestas y los desacuerdos. Dos votos coincidentes en una escena no cubren el resto del episodio.
- Ante reportes contradictorios sobre un hecho o votos coordinados, suspender la recomendación afectada y solicitar una revisión independiente. Evitar puntajes personales de reputación en la demo.
- Mantener los comentarios libres fuera de la interfaz infantil. El agente solo consulta etiquetas revisadas. Una corrección relevante debe volver a pedir aprobación para esa versión.
- Para estimar omisiones, revisar también segmentos sin alertas. Si nadie lo hace, la comunidad solo estaría confirmando lo que el algoritmo ya encontró.

## Qué probar antes de crecer

Una lista manual podría resolver el mismo problema. Comparar con [la prueba de selección familiar](../validacion/cuidadores.md) y [la demo integrada](../validacion/demo-integrada.md). Investigar por separado IMDb Parents Guide, Common Sense Media, DoesTheDogDie, Kids-In-Mind y VidAngel antes de afirmar originalidad. Quedan por comprobar los permisos de procesamiento y reproducción en plataformas externas.

La [guía conversacional](agente-infantil.md) es opcional. Todas las decisiones anteriores deben funcionar con botones.
