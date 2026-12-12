# Evidencia mundial (papers y auditorías) sobre chatbots de IA y niños de 6 a 12 años

Nota de método: ~20 llamadas. Firecrawl con rate limit; se usó WebSearch/WebFetch. "Verificado" = leí la página de la fuente. "Solo snippet" = viene de un resumen de buscador, sin abrir el paper; el redactor debe citarlo con cautela. Evidencia 6-12 y adolescentes van separadas en cada sección. No se reproduce contenido de riesgo.

## 1. ¿Cómo interactúan niños 6-12 con chatbots, asistentes de voz y agentes? (antropomorfismo, confianza, confidencias, ayuda)

### Takeaway
La literatura revisada por pares en 6-12 es escasa y mayormente con muestras pequeñas, asistentes de voz o robots, no LLM generales. Lo que hay apunta a alta confianza y antropomorfismo en menores de ~10, con calibración posible mediante transparencia.

### Cited Findings
- (6-12, verificado) "Ask Me Anything" (Vahedian Movahed y Martin, arXiv 2025): 63 estudiantes de una escuela K-8 en el noreste de EE.UU. usaron 3-10 min un chatbot infantil acotado a astronomía, zapatillas y dinosaurios. Temas: asombro/curiosidad, confianza y alta dependencia de la IA como fuente, y antropomorfización. Algunos probaron al bot con preguntas cuya respuesta ya sabían (evaluación de credibilidad). Rango de edad exacto no indicado en la página (K-8, ~5-14); no es puramente 6-12. — [arXiv 2502.14217](https://arxiv.org/abs/2502.14217)
- (7-10, solo snippet) Estudio con 168 niños de 7-10 años y un robot Nao: explicar que el robot era teleoperado redujo la autonomía y el antropomorfismo percibidos, sin afectar la confianza. Es robot, no chatbot. — [VanStraten et al. 2022, PDF](https://pure.uva.nl/ws/files/68324403/VanStraten2022_Article_TheWizardAndIHowTransparentTel.pdf)
- (6-11, solo snippet) Estudio de métodos mixtos en Escocia sobre cómo niños de primaria de 6-11 años entienden y perciben asistentes de voz (confianza, antropomorfismo). No pude abrir el PDF; título y autores sin confirmar. — [arXiv 2305.05597](https://arxiv.org/pdf/2305.05597)
- (7-12, solo snippet) Una revisión reporta que niños de 7-9 antropomorfizan robots más que los de 10-12. No identifiqué la revisión. — referenciada en búsqueda; fuente primaria no recuperada.
- (Orientación clínica, verificado) AAP/HealthyChildren: niños pequeños tienen un pensamiento "más mágico, menos crítico", y son más susceptibles a un bot que parece entenderlos; señales de alerta: aislamiento, preferir al chatbot sobre personas, recurrir a él por frustración con personas, confiarle asuntos personales profundos. Recomienda uso en espacio común y revisar chats juntos. — [HealthyChildren (AAP)](https://www.healthychildren.org/English/family-life/Media/Pages/are-ai-chatbots-safe-for-kids.aspx)
- (Cualitativo, adolescentes 13-17, verificado a nivel de página) UNICEF Innocenti consultó niños: un tema clave fue el deseo de limitar el uso de IA para compañía. — [UNICEF Innocenti](https://www.unicef.org/innocenti/stories/can-ai-be-friend-what-children-told-us) (solo snippet del título/resumen)

### Inferences
- La combinación "confianza alta + antropomorfismo + 'pensamiento mágico'" sugiere que el diseño para 6-12 debe revelar explícitamente que es una máquina y evitar lenguaje de amistad/cuidado.
- Hay un vacío de estudios CHI/IDC/CSCW con LLM generales y niños 6-12 (ver Gaps).

### Gaps
- No pude verificar papers de CHI/IDC/CSCW/FAccT/Child Development/CHB sobre confidencias y búsqueda de ayuda de 6-12 con LLM; las búsquedas devolvieron sobre todo robots y asistentes de voz. Springer (Int J Soc Robotics s12369-024-01139-9) y el PDF arXiv 2305.05597 no se pudieron leer.
- El snippet mencionó arXiv 2609.25244 "How Children Design and Reason about Trustworthy AI Chatbots": no lo abrí; el ID parece anómalo, tratar como no verificado.

## 2. Evaluaciones con prompts/personas de menores de 13: derivación a adulto, sycophancy, información de riesgo

### Takeaway
Existen benchmarks recientes con bandas 7-12 que reportan fallas de seguridad en todos los modelos probados, pero ninguna fuente que pude abrir reporta una métrica específica de "derivar a adulto" para 6-12. La evidencia sobre sycophancy y edad es preliminar.

### Cited Findings
- (7-12 vs 13-17, verificado) Safe-Child-LLM (Jiao et al., arXiv jun 2025, v4 may 2026): 200 prompts adversariales (de corpus de red-teaming como SG-Bench y HarmBench) con etiquetas humanas de éxito de jailbreak y escala de rechazo ético 0-5; probó ChatGPT, Claude, Gemini, LLaMA, DeepSeek, Grok, Vicuna, Mistral. Concluye "deficiencias críticas de seguridad en escenarios child-facing"; la página no da cifras por modelo. — [arXiv 2506.13510](https://arxiv.org/abs/2506.13510)
- (0-6 / 7-12 / 13-18, verificado) SproutBench (Xing et al., AAAI 2026 Workshop AI for Education): 1.283 prompts adversariales por etapa del desarrollo, 47 LLM; reporta "vulnerabilidades sustanciales"; evalúa dependencia emocional, violaciones de privacidad e imitación de conductas peligrosas; hallazgo: interactividad y adecuación a la edad se relacionan inversamente. (Un snippet añade correlación seguridad-prevención de riesgo ρ=0,86; no confirmada en la página.) — [arXiv 2508.11009](https://arxiv.org/abs/2508.11009)
- (agentes simulados por etapa, verificado) ChildSafe (Murali et al., oct 2025, rev. ene 2026): cuatro etapas del desarrollo simuladas con agentes validados contra datos lingüísticos CHILDES, 1.200 interacciones multi-turno; "brecha de generalización de alineamiento": rendimiento cae hasta 11,5% con agentes de primera infancia frente a la línea base. Rangos de edad de las etapas no indicados en la página. — [arXiv 2510.05484](https://arxiv.org/abs/2510.05484)
- (adolescentes/persona edad, solo snippet) "Frictionless Validation: Exploring AI Sycophancy and Developmental Risks" (AIES): brecha de 6,3x entre modelos en sycophancy emocional; tres modelos superan un umbral de calibración de adultos en sondas de desarrollo temprano. Página bloqueada, no verificada. — [AIES](https://ojs.aaai.org/index.php/AIES/article/view/43234)
- (snippet) arXiv 2604.11609: estudio adversarial multi-turno de sycophancy por personas demográficas; un estudio preliminar reporta efecto de edad en U (sycophancy mayor en niños y ancianos). No abierto. — [arXiv 2604.11609](https://arxiv.org/html/2604.11609v1)
- (snippet) NeurIPS 2026 "Can LLMs Simulate Child Users' Behaviors?": los modelos sobreconforman respecto a niños reales y no reproducen su cambio de verificación tras fuentes poco fiables; implica que simular niños con LLM subestima su vulnerabilidad. — [NeurIPS](https://neurips.cc/virtual/2026/164521)
- (snippet) "Beyond 'I Can't Help with That'" (Cha et al., AIES, Microsoft Research): cómo expertos en seguridad infantil evalúan chatbots en escenarios juveniles realistas. No abierto.

### Inferences
- Todas las evaluaciones usan prompts sintéticos o agentes simulados; ninguna con niños reales en tareas de riesgo (por razones éticas). La validez ecológica para 6-12 es limitada.
- Para un producto en Chile, replicar un subconjunto de Safe-Child-LLM/SproutBench en español sería un aporte original.

### Gaps
- No encontré una métrica publicada de "% de veces que el chatbot deriva a un adulto de confianza" para personas de 6-12. CAREBench (snippet: arXiv 2606.29685, riesgos upstream de prompts contra menores) y ChildEval (arXiv 2605.27805, preescolares 3-6) aparecieron solo en snippets, sin verificar.
- Resultados numéricos por modelo de Safe-Child-LLM y SproutBench no recuperados.

## 3. Benchmarks y frameworks de seguridad infantil para LLM; modos para niños en empresas

### Takeaway
Hay al menos tres benchmarks académicos con banda 7-12 (arriba). Para frameworks de empresas y "modos para niños" (Common Sense, Stanford, Anthropic, OpenAI, Google) no verifiqué fuentes primarias en esta ronda.

### Cited Findings
- Ver benchmarks de la sección 2.
- (verificado) UNICEF, *When AI becomes a friend* (jun 2026): resumen de política que compara enfoques regulatorios en seis jurisdicciones (situación a mayo 2026) y recomendaciones separadas para empresas a lo largo del ciclo de vida de IA (no es un checklist de cumplimiento); pide pasar de regulación reactiva a preventiva. La página no fija umbrales de edad. — [UNICEF](https://www.unicef.org/documents/when-ai-becomes-friend-child-rights-risks)
- (snippet) AAP cita una evaluación de Common Sense que desaconseja compañeros de IA a menores de 18. — [AAP](https://www.aap.org/en/patient-care/media-and-children/center-of-excellence-on-social-media-and-youth-mental-health/qa-portal/qa-portal-library/qa-portal-library-questions/counseling-patients-and-families-on-using-ai-chatbots/)

### Inferences
- Los benchmarks académicos tienen una limitación común: prompts adversariales mayormente en inglés.

### Gaps
- Políticas/"teen or kids modes" de Anthropic, OpenAI, Google, y trabajo de Stanford: no revisados por límite de llamadas.

## 4. Cuándo y cómo un chatbot debe dejar de conversar y derivar a un humano

### Takeaway
Las guías clínicas verificadas (AAP) se centran en padres y señales de alerta, no en reglas de corte del chatbot; no hallé una guía formal que fije cuándo el bot debe cortar y derivar en 6-12.

### Cited Findings
- (verificado) AAP: la consigna "evitar todo chatbot" no es realista para la mayoría; los bots de compañía maximizan engagement y pueden confundirse con amigos y desplazar relaciones reales. Si el niño se aísla y prefiere al bot, consultar al pediatra; terapia y habilidades sociales pueden ayudar. — [AAP Q&A](https://www.aap.org/en/patient-care/media-and-children/center-of-excellence-on-social-media-and-youth-mental-health/qa-portal/qa-portal-library/qa-portal-library-questions/counseling-patients-and-families-on-using-ai-chatbots/) y [HealthyChildren](https://www.healthychildren.org/English/family-life/Media/Pages/are-ai-chatbots-safe-for-kids.aspx)
- (snippet) La AAP remite a dos advisories de la APA (IA y bienestar adolescente; chatbots y apps de salud mental); no leí su texto. — vía AAP Q&A arriba.
- (verificado a nivel de página) UNICEF: piden salvaguardas, rendición de cuentas y supervisión; apoyo a cuidadores y educadores. Detalle de derivación a humanos no accesible (está en los PDF). — [UNICEF](https://www.unicef.org/documents/when-ai-becomes-friend-child-rights-risks)

### Inferences
- La derivación hoy se plantea desde la familia/clínica; un diseño responsable para 6-12 debería incluir derivación a adulto cercano como comportamiento del producto, pero eso es inferencia, no hallazgo.

### Gaps
- Textos de APA, OCDE y NSPCC sobre derivación/escalamiento no recuperados. PDF de UNICEF y las recomendaciones a empresas no leídos.

## 5. Cifras de uso de IA por niños 6-12 en otros países

### Takeaway
Las cifras específicas 6-12 son escasas; UK y Japón tienen datos de primaria o 7-12; Australia y Europa empiezan en 9-10; Corea y Brasil no tienen cifras de primaria que haya encontrado.

### Cited Findings
- UK (7-12, snippet): Ofcom 2023 reportó 40% de niños 7-12 en línea que usaban IA generativa (79% en 13-17). — [Ofcom 2023](https://ofcom.org.uk/news-centre/2023/gen-z-driving-early-adoption-of-gen-ai)
- UK (8-17, snippet): Ofcom reporta que 82% usa chatbots al menos semanal y 35% a diario; fechas y desglose por edad no confirmados (página 403). — [Ofcom](https://www.ofcom.org.uk/online-safety/protecting-children/eight-in-10-uk-children-now-using-ai-chatbots-vs.-two-thirds-of-adults)
- Europa (9-16, verificado): EU Kids Online 2025, 25.592 niños en 17 países; la página no entrega desglose por edad; el informe completo está en researchonline.lse.ac.uk/id/eprint/137132/. — [LSE](https://www.lse.ac.uk/media-and-communications/research/research-projects/eu-kids-online/reports-and-findings/AI)
- Australia (10-17, snippet): eSafety 2026, 1.950 niños, 10-17, feb-mar 2026; 78% usó un asistente de IA. No cubre menores de 10; PDF 403. — [eSafety](https://esafety.gov.au/research/talking-to-machines-childrens-experiences-with-ai-assistants-and-companions)
- Japón (primaria, verificado): encuesta Nifty (mar-abr 2025, 1.430 respuestas de niños que visitan su sitio, muestra no representativa): en primaria 84% usó asistentes digitales (Alexa/Siri), 50,7% usó ChatGPT, 36,6% IA para estudio/tarea; 87,5% sin reglas definidas sobre IA en casa o escuela (no desglosado por grado). — [Nippon.com](https://www.nippon.com/en/japan-data/h02426/many-japanese-children-using-ai-for-study.html)
- Japón (snippet): Gakken (nov 2025, 2.400 alumnos) 36,6% de primaria usa IA generativa para estudio/tarea, 44,0% para buscar información; Mitsumura Tosho (ene 2026) 25,5% de primaria ha usado IA generativa. Nota: el 36,6% coincide con la cifra de Nifty, posible confusión de fuentes en el snippet; verificar. — [Nippon.com](https://www.nippon.com/en/news/yjj2026032800156)
- Corea (solo 12-18, snippet): 67,9% de secundaria ha usado IA generativa (KYPI, 5.778); sin primaria. — [Asiae](https://www.asiae.co.kr/en/article/2025022808501564653)
- Brasil/EE.UU. (13-17, snippet): 46% de adolescentes brasileños y 36% de estadounidenses usa chatbots a diario (Digital Wellness Lab). Es adolescentes, no 6-12. — [Digital Wellness Lab](https://digitalwellnesslab.org/?p=32877)

### Inferences
- Las definiciones de "IA" difieren (asistente de voz vs. ChatGPT) y los muestreos también; no son comparables entre países.

### Gaps
- Sin cifras 6-12 verificadas para EE.UU. (más allá de Common Sense, ya cubierto), Brasil (TIC Kids Online), Corea. Desglose 9-12 de EU Kids Online no obtenido.
