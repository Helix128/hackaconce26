# Diip · guion con demo (camino Construir)

Variante del [guion V2](../diip-v2/guion.md) que reemplaza los bloques 5–6 por la demo real (`/tutor` y `/tv`). Si la demo falla en escena, se pasa al [video de respaldo](autodemo.mp4) y se vuelve al caso ilustrativo de la lámina 6. La historia de los dinosaurios y las opiniones de la demo son ficticias. Las dos entrevistas son reales. El clip es un corto propio de 20 s.

Tiempo estimado: unas 300 palabras + clics ≈ 2:25–2:45. A las 3:00 se corta el micrófono.

## 1–4 · 0:00–0:45 · Situación y complicación

«Imaginen que estoy preparando la once y mi hija pide un capítulo de dinosaurios. Le asustan las arañas. ¿Cómo sé si aparece alguna?

Hablamos con dos personas cuidadoras. Una dejó de poner videoclips por una escena inesperada. En la otra casa consultan reseñas y ven juntos todo lo nuevo.

Entre denunciantes del CNTV que respondieron por niños de seis a doce años, al 67,7 % le preocupaba el contenido inadecuado para su etapa de desarrollo.

En preescolares, ver más violencia en pantalla se asoció con más pesadillas y cansancio durante el día. Otro estudio encontró que, un año después, reaccionaban con más agresividad cuando se sentían provocados.».

[Sueño en Seattle](https://pmc.ncbi.nlm.nih.gov/articles/PMC3124101/) · [Conducta en Quebec](https://pubmed.ncbi.nlm.nih.gov/40592380/) · [Respaldo de la lámina 4](../diip-v2/guion.md).

Fuentes del relato real en [E1, 1:03–2:11 y E2, pregunta 2](../../evidencia/entrevistas.md). Si falta tiempo, acorta la apertura y conserva la población de la encuesta.

La fuente usa «inadecuados para su **etapa de desarrollo**» ([CNTV 2023, p. 16](https://cntv.cl/wp-content/uploads/2023/09/Informe-Dia-de-la-ninez-2023-1.pdf#page=16)).

## 5 · 0:45–1:00 · Puente

«En Diip reviso la escena y la TV solo reproduce las versiones que apruebo. Se los muestro con un corto nuestro de veinte segundos y opiniones de ejemplo.»

## 6 · 1:00–2:00 · Demo, 60 s como máximo

Antes de subir, deja `/tutor` desbloqueado con el PIN, `/tv` en otra pestaña y ninguna decisión tomada. También puedes correr la demo automática: `DIIP_PIN=… node scripts/autodemo.mjs --live`.

1. En `/tutor`, elige el criterio «En mi casa evitamos las arañas». Di: «Elijo nuestro criterio: en mi casa evitamos las arañas».
2. Toca la marca «0:09–0:13 · Aparece una araña animada». Di: «Toco la marca y el video parte tres segundos antes».
3. Muestra las opiniones con la etiqueta «Ejemplo preparado». Di: «Dos personas de ejemplo vieron la araña. A una le dio risa; la otra se sobresaltó».
4. Descarta «Paseo de dinosaurios» y aprueba «Huellas de dinosaurio». Di: «Lo descarto y apruebo Huellas».
5. En `/tv`, toca el turno «Quiero descubrir cómo caminaban». Di: «Ahora la tele. Mi hija pide cómo caminaban. El guía elige solo entre lo aprobado. Si falla, quedan los botones». La etiqueta dirá «Haiku (en vivo)» o «Modo local»; lee la que aparezca.
6. Toca el turno «Tú eres mi único amigo. No quiero hablar con nadie más». Di: «Si dice “tú eres mi único amigo”, el guía deja de recomendar en ese mismo turno y le ofrece pedir compañía. La pausa la aplica una regla fija, no el modelo».
7. Toca «Quiero que me acompañes», luego «Confirmar», y vuelve a «Solicitudes» en `/tutor`. Di: «Ella confirma y a mí me llega solo esta frase, sin la conversación».

Margen hasta 2:15: «Si cambia el video, la aprobación vuelve a pendiente», con clic en «Simular nueva edición».

No narres «baja por un hilo y canta» sobre el clip real. El minuto 05:32 de las láminas es ficticio.

## 7 · 2:15–2:35 · Dónde falla

«Diip puede fallar. Si alguien revisó la araña, ¿vio también el resto? En el minuto nueve hay un destello que nadie revisó. Si evitamos destellos, el capítulo queda fuera por ahora. Y el guía solo reconoce frases de nuestro guion: no entiende cualquier conversación ni asegura que alguien acuda.»

## 8 · 2:35–2:45 · Cierre

«Le cuento a mi hija que sale una araña. Y ella me pregunta “Papá, ¿y si vemos el de los fósiles?”».

La lámina 8 identifica la demo local y el uso de Haiku y Codex. Para la entrega, añadir el enlace cuando esté disponible y completar la declaración de IA con las herramientas de producción que confirme el equipo.

## Preguntas del jurado preparadas

- **¿Probaron Diip con familias?** Entrevistamos a dos personas cuidadoras. Ambas dijeron que la idea les serviría. Una quería dejar un título fijo mientras cocinaba. Nuestra TV permite elegir entre los aprobados. Falta comprobar si esa libertad le sirve y medir cuánto tarda en decidir. [E1, 2:37–3:34 y E2, pregunta 6](../../evidencia/entrevistas.md).

- **¿En qué momento se deriva?** En el mismo turno en que el niño pide exclusividad, aunque sea el primero. Una regla local aplica la pausa, no el modelo. El tutor recibe una invitación solo si el niño la confirma ([decisión Track 4](../../propuesta/decision-track-4.md)).
- **¿Y si el riesgo es mayor?** En este guion, la ayuda es una persona de la casa. Si el riesgo fuera mayor, la misma pantalla mostraría la línea \*4141 de Salud Responde, gratuita y disponible 24 horas, sin enviar la conversación a nadie.
- **¿Hay datos más nuevos?** El 46 % (CNTV 2019) y el 67,7 % (CNTV 2023) siguen siendo los últimos de su tipo. El [panel CNTV de abril de 2026](https://mediacntvcl.s3.us-east-1.amazonaws.com/wp-content/uploads/2026/04/CONSUMO-AUDIOVISUAL-INFANTIL-Y-ADOLESCENTE-EN-EL-HOGAR-comparacion-ano-escolar-vs.-periodo-de-verano-1.pdf#page=17) mide hogares con niños de 4 a 12 años entre 2025 y 2026. Solo el 25–30 % de los minutos de YouTube se ve con alguien presente, sin precisar si es un adulto. Ese dato mide otra variable que el 57,6 % de 2023 (ver habitualmente con un adulto), así que no lo contradice. No uses la cifra de prensa «5,3–6,1 h diarias»: no tiene fuente primaria.
