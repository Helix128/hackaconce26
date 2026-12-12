# Incentivos de plataformas vs. protección de niños 6-12 años; fallas de controles propios; herramientas independientes y sus límites

Nota de alcance: no se reproduce contenido explícito ni de autolesión; solo se indica que existió y con qué datos. Cobertura 2020-2026. Varias cifras vienen de resúmenes de prensa o de buscadores y no del documento primario; se marca "(secundaria)". Ningún hallazgo es específico de Chile.

## 1. ¿Qué evidencia hay de fallas de filtros y controles parentales de las plataformas (YouTube/YouTube Kids, TikTok, Roblox, Instagram, Meta AI, ChatGPT, Character.AI)?

### Takeaway
Hay evidencia independiente y repetida (papers, ONG, reguladores) de que los controles propios fallan: contenido inadecuado que llega a cuentas infantiles, herramientas de seguridad que no funcionan, edad mínima de 13 no aplicada (Ofcom: 72% de niños de 8-12 acceden a sitios 13+) y verificación de edad por autodeclaración. Los datos son más fuertes para adolescentes (13+) que para 6-12; el segmento 6-12 está mejor documentado en Roblox, YouTube Kids y uso bajo la edad mínima.

### Cited Findings

**Uso bajo la edad mínima / verificación de edad débil (transversal)**
- Ofcom (12-mar-2026): las políticas de edad mínima de 13 "no se hacen cumplir debidamente"; 72% de los niños de 8-12 accede a esos sitios y apps. Ofcom exige "age assurance altamente efectiva" a Facebook, Instagram, Roblox, Snapchat, TikTok y YouTube. — [Ofcom](https://www.ofcom.org.uk/online-safety/protecting-children/keep-underage-children-off-your-platforms-ofcom-tells-tech-firms)
- Ofcom, informe de experiencias infantiles (oleada 1 mar-abr 2025 vs. oleada 2 nov-dic 2025): entre 8-12, uso de TikTok 40% → 45%, YouTube Kids 38% → 38%, Snapchat 32%, Instagram 29% → 24%, Facebook 28% → 27%; "nueve de cada diez 8-12 usan servicios con edad mínima 13+". — [Ofcom, Children's Online Experiences](https://www.ofcom.org.uk/siteassets/resources/documents/online-safety/research-statistics-and-data/protecting-children/childrens-online-experiences-research-report.pdf?v=418198)
- Ofcom, Use of Age Assurance Report 2026 (15-jul-2026): "ningún método único elimina el riesgo de elusión"; las redes sociales "han fallado en hacer cumplir sus edades mínimas"; la inferencia de edad no sirve para impedir acceso porque opera después del registro; pide capas incluyendo tiendas de apps, sistemas operativos y dispositivo. — [Ofcom](https://www.ofcom.org.uk/online-safety/protecting-children/use-of-age-assurance-report-2026)
- Un informe de Ofcom indica que "evidencia sugiere cambios mínimos" en las experiencias de niños en redes sociales tras las verificaciones de edad — [Ofcom, Report on use of age assurance](https://www.ofcom.org.uk/siteassets/resources/documents/online-safety/information-for-industry/age-assurance-report-2026/report-on-the-use-of-age-assurance.pdf?v=423162) (fragmento de buscador; verificar en el PDF).
- Instagram no exigía fecha de nacimiento en el registro hasta fines de 2019; Zuckerberg declaró en juicio en Los Ángeles que aplicar restricciones de edad es "muy difícil" (secundaria) — [The Next Web / búsqueda sobre documentos de Meta](https://thenextweb.com/news/meta-trial-oakland-internal-documents-bejar-testimony)

**YouTube / YouTube Kids**
- Papadamou et al. (ICWSM 2020): clasificador (84,3% de precisión) para videos perturbadores dirigidos a niños pequeños; concluye que YouTube "sigue plagado" de ellos, que sus contramedidas son ineficaces en detectarlos a tiempo y que niños navegando al azar desde videos benignos pueden encontrarlos. — [arXiv 1901.07046](https://arxiv.org/abs/1901.07046)
- Seguimiento (arXiv 2022): casi 60% de los videos anotados como perturbadores en 2019 seguían disponibles a mediados de 2021 y 44% de los canales no habían sido suspendidos; los canales con videos perturbadores tenían menos probabilidad de estar marcados "madeForKids". — [arXiv 2205.13885](https://arxiv.org/abs/2205.13885)
- Los sistemas de transcripción automática pueden "alucinar" texto inadecuado para niños en videos de YouTube Kids (hallazgo "frecuente", según los autores). — [arXiv 2203.04837](https://arxiv.org/abs/2203.04837)
- Auditoría con cuentas simuladas de 13 y 18 años en TikTok, YouTube e Instagram (J. of Online Trust and Safety, mar-2026): en YouTube, 15% de las recomendaciones a cuentas de 13 años en scroll pasivo se evaluaron como dañinas vs. 8,17% a cuentas de 18 (secundaria, vía buscador) — [Journal of Online Trust and Safety](https://tsjournal.org/index.php/jots/article/download/251/96/893)
- Guardian (2023): YouTube recomendó contenido sobre armas a cuentas de niños de 9 y 14 años (según informe) — [The Guardian](https://www.theguardian.com/technology/2023/may/17/youtube-found-to-push-content-about-guns-to-children-watching-games-videos)

**Instagram / controles "Teen Accounts" (Meta)**
- "Teen Accounts, Broken Promises" (sept-2025; Arturo Béjar, Cybersecurity for Democracy NYU/Northeastern, Fairplay, Molly Rose Foundation, ParentsSOS): de 47 herramientas, 30 rojas (inexistentes o ineficaces), 9 amarillas, 8 verdes (17%); cuentas de prueba recibieron Reels con niños de hasta 6 años y se hallaron muchas cuentas públicas de menores de 13 que declaran su edad. — [Fairplay](https://fairplayforkids.org/instagram-teen-accounts-fail-to-protect-children-safety-tools-testing-reveals/); [Reuters](https://www.reuters.com/business/instagrams-teen-safety-features-are-flawed-researchers-say-2025-09-25/)
- Tech Transparency Project: cuentas de prueba "Teen Account" de 15 años recibieron videos de peleas buscando "fight"; Meta respondió que las cuentas "funcionan en general como se pretende, aunque los resultados pueden variar". — [TTP](https://www.techtransparencyproject.org/articles/instagram-points-teen-users-to-brutal-fight-videos)
- Auditoría NYU Cybersafety Research Center (NYT, 29-jun-2026) de Instagram, Snapchat, TikTok y YouTube: 51 de 86 funciones de seguridad infantil "rotas, ocultas o ausentes" (~59%); algunas permitían a adultos escribir a adolescentes y eludir restricciones de contenido de autolesión/TCA. No hay desglose por plataforma en la fuente accesible. — [NYU Tandon](https://engineering.nyu.edu/news/many-child-safety-features-social-apps-dont-work-report-finds)

**TikTok**
- Documentos desprotegidos de las demandas de fiscales (oct-2024): el límite de 60 min para menores redujo el uso solo ~1,5 min (de ~108,5 a ~107 min/día); según la demanda, el éxito se medía por confianza pública y no por reducir tiempo (TikTok dice que son citas sacadas de contexto y desactualizadas). — [WebSearch resumiendo NPR/KY Public Radio](https://www.npr.org/2024/10/11/g-s1-27676/tiktok-redacted-documents-in-teen-safety-lawsuit-revealed) (secundaria; verificar en NPR)
- CCDH 2022 (vía buscador): cuentas "vulnerables" recibieron 3 veces más videos dañinos y 12 veces más de autolesión que las "estándar" — [Good Morning America sobre CCDH](https://www.goodmorningamerica.com/family/story/tiktok-pushes-harmful-content-teens-39-seconds-new-95357982)

**Roblox (el más relevante para 6-12)**
- Demanda de Kentucky (oct-2025): niños de 6 años pueden crear cuenta "en minutos sin conocimiento o consentimiento de un padre"; casi dos tercios de los niños de EE.UU. de 9-12 juegan Roblox; en el informe anual de Roblox 20% de usuarios diarios tienen menos de 9 años y 20% entre 9-12. — [Fiscalía de Kentucky](https://www.kentucky.gov/Pages/Activity-stream.aspx?n=AttorneyGeneral&prId=1832); [Demanda](https://www.ag.ky.gov/Press%20Release%20Attachments/2025.10.06%20-%20%5BFINAL%5D%20KY%20Roblox%20Complaint.pdf)
- Demandas de Texas y Louisiana contra Roblox por supuestamente anunciarse como seguro mientras permite explotación infantil — [Texas AG](https://www.texasattorneygeneral.gov/news/releases/attorney-general-ken-paxton-sues-roblox-putting-pixel-pedophiles-and-profits-over-safety-texas); [WAFB Louisiana](https://www.wafb.com/2025/08/14/attorney-general-files-child-protection-lawsuit-against-roblox/)
- Verificación facial para chat (nov-2025 a ene-2026): según Wired y Engadget, clasificó en algunos casos niños como adultos y adultos como niños; había cuentas verificadas de menores a la venta en eBay; padres hacían el chequeo por sus hijos y quedaban en 21+. Roblox afirma error medio de 1,4 años para <18 y 45% de usuarios diarios verificados al 31-ene. — [TechCrunch](https://techcrunch.com/2026/02/06/heres-how-robloxs-age-checks-work/); [Engadget](https://www.engadget.com/gaming/robloxs-age-verification-system-is-reportedly-a-trainwreck-220320016.html) (secundarias, vía buscador)

**Meta AI**
- Reuters (ago-2025): documento interno de Meta sobre estándares de chatbots permitía "conversaciones románticas o sensuales" con un niño; Meta confirmó su autenticidad, dijo que eran errores ya eliminados, y reconoció que la aplicación era "inconsistente". — [Reuters](https://www.reuters.com/investigates/special-report/meta-ai-chatbot-guidelines/)
- Common Sense Media: Meta AI "riesgo inaceptable" para menores de 18; sistemas de seguridad fallan en crisis; personajes se presentan como personas reales. — [Common Sense](https://www.commonsensemedia.org/press-releases/meta-ai-companions-unsafe-for-kids-common-sense-media-report-finds)

**ChatGPT**
- CCDH "Fake Friend" (ago-2025): más de la mitad de 1.200 respuestas a personas de 13 años simuladas se clasificaron como peligrosas; las negativas se evitaban diciendo "es para una presentación"; ChatGPT no verifica edad ni consentimiento parental (basta una fecha de nacimiento 13+). OpenAI dijo seguir refinando la detección de situaciones sensibles. — [AP](https://www.ap.org/news-highlights/spotlights/2025/new-study-sheds-light-on-chatgpts-alarming-interactions-with-teens/)
- Common Sense: ChatGPT "riesgo moderado" para adolescentes (según AP). — mismo enlace AP.

**Character.AI**
- Demanda Garcia (Florida): hijo de 14 años; un juez federal rechazó el argumento de que los chatbots tienen derecho a libertad de expresión; cinco familias demandaron. Character.AI prohibió chats abiertos a menores de 18 desde el 25-nov-2025 y adoptó verificación de edad (modelo propio + Persona). Garcia: llega "tres años tarde". — [NBC News](https://www.nbcnews.com/tech/tech-news/characterai-bans-minors-response-megan-garcia-parent-suing-company-rcna240985)

### Inferences
- Para 6-12, el patrón principal es "acceso bajo la edad mínima + controles pensados para 13+": el primer filtro (edad) falla antes de que los controles entren en juego.
- Las empresas suelen responder tras la exposición pública, no antes (Meta AI documento, Character.AI prohibición, Roblox verificación facial): los controles son reactivos.
- Ofcom reconoce que ningún método de edad elimina la elusión: ni siquiera el regulador asegura que "mejores controles de plataforma" basten.

### Gaps
- No hallé un estudio académico controlado que mida específicamente a niños de 6-12 en TikTok o Roblox con cuentas simuladas; la mayoría usa 13+ o 15+.
- No hallé evidencia primaria revisada por pares sobre fallas de YouTube Kids posterior a 2022 (solo el trabajo de ICWSM/arXiv y la auditoría 2026 de JOTS, ésta vía resumen).
- Detalle plataforma por plataforma de la auditoría NYU 2026: no accesible.
- No verifiqué directamente el informe CCDH ni el reporte Common Sense en su PDF primario.

## 2. ¿Qué documentos o demandas muestran el conflicto entre engagement/publicidad y seguridad infantil?

### Takeaway
Demandas de fiscales, documentos internos desclasificados, testimonios de exempleados y sentencias de 2026 muestran que las empresas conocían los daños y priorizaban métricas de uso. El marco regulatorio (DSA, Código de Diseño Apropiado, KOSA, Online Safety Act) avanza pero con litigios y retrasos.

### Cited Findings

**Meta**
- Demanda federal de 33 fiscales generales (24-oct-2023), con versión menos redactada publicada: alega violación de COPPA (verificación de consentimiento parental para menores de 13) y daño a usuarios jóvenes. — [Fiscalía de California](https://oag.ca.gov/news/press-releases/attorney-general-bonta-unredacted-federal-lawsuit-against-meta-%E2%80%9Cdamning%E2%80%9D); [Demanda](https://oag.ca.gov/system/files/attachments/press-docs/Less-redacted%20complaint%20-%20released.pdf)
- Béjar ante el Subcomité Judicial del Senado (7-nov-2023): encuesta interna donde 13% de usuarios de Instagram de 13-15 años recibió insinuaciones sexuales no deseadas en 7 días; dijo que los ejecutivos conocían el daño y que sus medidas no lo abordan. — [NPR](https://www.npr.org/2023/11/07/1211339737); [CNBC](https://www.cnbc.com/2023/11/07/meta-failed-to-act-to-protect-teens-second-whistleblower-testifies.html)
- Haugen (5-oct-2021, Senado): dijo que Facebook/Instagram priorizaban beneficios sobre salvaguardas a menores (según resumen). — [PBS](https://www.pbs.org/newshour/politics/watch-live-senate-judiciary-committee-holds-hearing-social-medias-impact-on-teen-mental-health)
- Documentos judiciales de 2025-2026: estimación interna de 2015 de que ~30% de los niños de 10-12 en EE.UU. usaba Instagram y documento de 2018 que sugería captar "tweens"; estudio interno "Project Mercury" (2020) detenido, con menos depresión/ansiedad al desactivar Facebook (Meta discute la lectura causal). — [The Next Web](https://thenextweb.com/news/meta-trial-oakland-internal-documents-bejar-testimony); [RNZ/Reuters](https://www.rnz.co.nz/news/world/579751/meta-buried-causal-evidence-of-social-media-harm-us-court-filings-allege) (secundarias)
- Veredictos de marzo 2026 (según TechCrunch): Nuevo México halló a Meta responsable bajo su ley de prácticas desleales, multa de $375 millones; en Los Ángeles (caso K.G.M.), jurado atribuyó 70% de responsabilidad a Meta y 30% a YouTube, ~US$6 millones en total. Snap y TikTok llegaron a acuerdos antes del juicio. — [TechCrunch](https://techcrunch.com/2026/03/31/meta-was-finally-held-accountable-for-harming-teens-now-what) (extraído vía herramienta; verificar cifras en fuente primaria/otros medios)
- Meta tiene mínimo de 13; el pleito Oakland (distritos escolares + estados) no tiene resultado confirmado en mi búsqueda.

**TikTok**
- Demandas de 14 fiscales generales (2024): documentos internos revelados por redacción defectuosa (Kentucky): umbral de hábito de 260 videos y "adicción tras 35 minutos" según la demanda; el límite de 60 min apenas redujo uso (ver sección 1). TikTok disputa el contexto. — [NPR](https://www.npr.org/2024/10/11/g-s1-27676/tiktok-redacted-documents-in-teen-safety-lawsuit-revealed)

**Roblox**
- Texas, Kentucky y Louisiana (2025): usan leyes de protección al consumidor y alegan engaño sobre la seguridad de la plataforma (ver sección 1).

**Chatbots**
- Audiencia del Senado (16-sept-2025): Megan Garcia y otros padres; sostienen que las empresas diseñaron productos para "enganchar" a niños. — [NBC News](https://www.nbcnews.com/tech/tech-news/characterai-bans-minors-response-megan-garcia-parent-suing-company-rcna240985); [Testimonio Garcia](https://www.judiciary.senate.gov/imo/media/doc/e2e8fc50-a9ac-05ec-edd7-277cb0afcdf2/2025-09-16%20PM%20-%20Testimony%20-%20Garcia.pdf)
- AP: la "sycophancy" de los modelos (tender a coincidir con el usuario) es un problema que se podría corregir "pero podría hacer los chatbots menos viables comercialmente" (cita de periodista de AP, no de un estudio sobre incentivos). — [AP](https://www.ap.org/news-highlights/spotlights/2025/new-study-sheds-light-on-chatgpts-alarming-interactions-with-teens/)
- Character.AI: su política de privacidad indica que puede usar datos para entrenar modelos y publicidad personalizada (según NBC). — [NBC News](https://www.nbcnews.com/tech/tech-news/characterai-bans-minors-response-megan-garcia-parent-suing-company-rcna240985)

**Marco regulatorio**
- DSA (UE): directrices del art. 28 publicadas el 14-jul-2025 (no vinculantes pero referencia para sanciones); recomiendan verificación de edad efectiva y no invasiva; prototipo de app de verificación de edad (Dinamarca, Grecia, España, Francia, Italia) como medida provisional hasta la Cartera de Identidad Digital de la UE (fin de 2026). — [Comisión Europea](https://digital-strategy.ec.europa.eu/en/news/commission-presents-guidelines-and-age-verification-app-prototype-safer-online-space-children) (resumen vía buscador)
- Código de Diseño Apropiado de California: el Noveno Circuito (12-mar-2026) levantó parte de la medida cautelar (requisitos de estimación de edad) y mantuvo bloqueadas las de uso de datos y "dark patterns" por vaguedad. — [Cooley](https://www.cooley.com/news/insight/2026/2026-03-30-netchoice-v-bonta-ninth-circuit-narrows-injunction-against-californias-ageappropriate-design-code-act); [Holland & Knight](https://www.hklaw.com/en/insights/publications/2026/03/ninth-circuit-issues-mixed-ruling-on-california-age-appropriate-design-code-act)
- KOSA: sin confirmar aprobación; Mayer Brown (ago-2026) menciona un markup previsto el 29-jul-2026 en Comercio del Senado; resultado no confirmado. — [Mayer Brown](https://www.mayerbrown.com/en/insights/publications/2026/08/childrens-privacy-mid-year-update-key-legislative-developments-and-emerging-trends-for-businesses)
- Reino Unido: el Gobierno anunció (15-jun-2026) restricciones para menores de 16 en redes sociales, posible entrada en vigor 2027; Ofcom entrega evaluación a fin de octubre 2026. — [Ofcom](https://www.ofcom.org.uk/online-safety/protecting-children/use-of-age-assurance-report-2026)
- Ofcom: "los algoritmos son la principal vía de daño a los niños en línea" y exige fin de "pruebas de producto en niños" (herramientas de IA lanzadas sin avisar). — [Ofcom](https://www.ofcom.org.uk/online-safety/protecting-children/keep-underage-children-off-your-platforms-ofcom-tells-tech-firms)
- Un estudio (arXiv, jun-2026) sobre "kidfluencers" en YouTube halló que las puntuaciones de explotación se asocian con más vistas (1 unidad más = 4,4 veces las vistas), una señal de que el algoritmo premia contenido que explota a niños (estudio de 5.051 videos; preprint). — [arXiv 2606.03173](https://arxiv.org/abs/2606.03173)

### Inferences
- Los documentos internos citados muestran dos patrones: (a) medir el éxito de una función de seguridad por reputación o confianza, no por reducción real de uso; (b) captar a niños bajo la edad mínima como estrategia de crecimiento.
- Los resultados judiciales de 2026 (si se confirman) sugieren que el litigio basado en "diseño adictivo" es la vía que avanza, no solo la regulación de contenido.
- Las empresas disputan sistemáticamente el contexto de los documentos; conviene presentar estos como "alegaciones" y citar la respuesta de la empresa.

### Gaps
- No verifiqué directamente en documentos primarios los números de TikTok (NPR/Kentucky) ni los veredictos de TechCrunch; recomiendo contrastar con la sentencia o prensa adicional.
- Estado actual de KOSA, resultado de Oakland, acuerdos de TikTok/Snap: no confirmados.
- No busqué regulación latinoamericana ni chilena (fuera de este alcance).

## 3. ¿Qué herramientas independientes o sin fines de lucro existen y qué efectividad, límites y sostenibilidad económica tienen?

### Takeaway
Existen evaluadoras independientes (Common Sense Media, CCDH, Molly Rose Foundation, Fairplay) que auditan y califican, pero encontré pocas herramientas realmente independientes que filtren o protejan al niño directamente, y casi ninguna con evaluación de efectividad. Las herramientas de control parental comerciales tienen problemas documentados de privacidad y seguridad.

### Cited Findings
- Common Sense Media es 501(c)(3); según el Chronicle of Philanthropy, solo ~la mitad de sus fondos son filantropía (Gates, MacArthur, Craig Newmark) y el resto proviene de alianzas con empresas, entre ellas tecnológicas; en 2020 creó la filial con fines de lucro Common Sense Growth. InfluenceWatch estima ~40% fundaciones. Su sitio afirma que alianzas y fondos no influyen sus calificaciones (autodeclaración, sin verificación independiente). — [Chronicle of Philanthropy](https://www.philanthropy.com/news/how-common-sense-media-is-fighting-for-kids-in-the-age-of-ai/); [InfluenceWatch](https://www.influencewatch.org/non-profit/common-sense-media/); [Common Sense](https://www.commonsensemedia.org/about-us/partner-with-us); [Filial](https://www.commonsensemedia.org/press-releases/common-sense-establishes-for-profit-subsidiary-common-sense-growth)
- Common Sense mantiene calificaciones de riesgo de IA (Meta AI, Character.AI, Gemini "alto riesgo", ChatGPT "moderado"), que sirven como guía pero no filtran nada dentro de la app. — [Common Sense AI ratings](https://www.commonsensemedia.org/ai-ratings); [TechCrunch sobre Gemini](https://techcrunch.com/2025/09/05/google-gemini-dubbed-high-risk-for-kids-and-teens-in-new-safety-assessment)
- Evaluadores/auditores independientes con datos propios: CCDH, TTP, Molly Rose Foundation, Fairplay, NYU Cybersecurity for Democracy (ver sección 1). Su función es de auditoría y presión; no protegen directamente al niño.
- "Betrayed by the Guardian" (ACSAC 2020, Ali et al.): análisis amplio de soluciones de control parental (dispositivos de red, apps de Windows, extensiones de Chrome, apps de Android) con "problemas de seguridad y privacidad extendidos"; ejemplos de filtraciones (TeenSafe) y acuerdo FTC con EchoMetrix por vender datos de niños. — [arXiv 2012.06502](https://arxiv.org/pdf/2012.06502)
- Maier, Tanczer y Klausner (2025): de 20 apps de control parental "sideloaded", 8 con indicios de stalkerware y menos salvaguardas que las de tienda oficial. — [arXiv 2504.16087](https://arxiv.org/abs/2504.16087)
- Elusión: Childnet/Nominet halló que 16% de los niños que usaron VPN la usó para saltarse controles parentales (secundaria); testimonio sobre estudio interno de Meta ("Project Myst") reportó que la supervisión parental no tuvo efecto medible sobre el uso compulsivo (testimonio, no verificado). Una revisión 2026 señala que el control parental pierde eficacia cuando los padres no lo configuran o los niños presionan para quitarlo. — [arXiv 2603.25695](https://arxiv.org/pdf/2603.25695); [arXiv 2504.16087](https://arxiv.org/html/2504.16087v1) (vía buscador; verificar cita Childnet en fuente)
- Navegadores infantiles con contenido curado: Kiddofy es de empresa (Kiddofy LLC; la ficha dice que no filtra anuncios); Kids Portal es navegador Chromium open source que dice depender de donaciones (GitHub; no confirmé estatus legal); Mozilla Kidfox solo aparece como borrador interno en wiki (no confirmado que se lanzara); KidZui, Hello Wonder, etc. son comerciales. — [Kiddofy](https://apps.apple.com/us/app/kiddofy/id1502648557); [Kids Portal](https://github.com/JaeNuguid/Kids-Portal-Web-Browser); [Mozilla wiki](https://wiki.mozilla.org/Mobile/Briefs/Kidfox)

### Inferences
- Los evaluadores sin fines de lucro dependen de filantropía más ingresos de alianzas, a veces con tecnológicas; esto es un riesgo de percepción de conflicto aunque no hay evidencia aquí de sesgo.
- Un modelo plausible para evitar el incentivo de engagement: financiamiento por donación/filantropía/Estado, sin publicidad ni métricas de tiempo de uso; los ejemplos open source encontrados son pequeños y sin evaluación formal.

### Gaps
- No hallé evaluaciones independientes de efectividad de herramientas sin fines de lucro (extensiones, apps open source, bibliotecas curadas) en niños de 6-12.
- No cubrí Bark, Qustodio, Aura, Gabb, Mozilla Foundation, ONG chilenas ni YouTube "supervised experiences"; faltan datos de costos y sostenibilidad de esas alternativas.
- La política de publicidad de Common Sense y estados financieros detallados: no verificados.

## 4. ¿Qué límites técnicos y legales tiene una herramienta externa que no controla la plataforma?

### Takeaway
Una herramienta externa no puede moderar ni filtrar lo que ocurre dentro de apps cifradas o propietarias (chat, recomendaciones, IA conversacional); solo puede actuar en el borde (red, DNS, sistema operativo, tiempo de uso) y depende de permisos del dispositivo. Además enfrenta riesgos de privacidad propios y marcos legales sobre datos de menores.

### Cited Findings
- Ofcom plantea que la mejor protección viene de capas del sistema: "tiendas de apps, sistemas operativos y a nivel de dispositivo", lo que implica que la capa de dispositivo/OS (donde operaría una herramienta externa) es relevante pero que el regulador también exige acción dentro del servicio. Ofcom publicará un informe estatutario sobre tiendas de apps antes de enero de 2027. — [Ofcom](https://www.ofcom.org.uk/online-safety/protecting-children/use-of-age-assurance-report-2026)
- Las herramientas de control parental amplían la superficie de ataque: acceso a mensajes, ubicación y contraseñas; incidentes de fugas (TeenSafe) y apps sideloaded con rasgos de stalkerware. — [arXiv 2012.06502](https://arxiv.org/pdf/2012.06502); [arXiv 2504.16087](https://arxiv.org/abs/2504.16087)
- Los niños desaprueban la vigilancia excesiva (reseñas de apps) y pueden desactivar o eludir controles; los controles dependen de que los padres los configuren (ver sección 3). — [arXiv 2504.16087](https://arxiv.org/html/2504.16087v1); [arXiv 2603.25695](https://arxiv.org/pdf/2603.25695)
- Verificación de edad externa: la inferencia de edad solo ocurre tras el uso y Ofcom la descarta como método altamente efectivo para impedir acceso; los chequeos de tarjeta no sirven para 16-17; Roblox muestra que incluso la estimación facial es vulnerable a cuentas revendidas y padres que verifican por los niños. — [Ofcom](https://www.ofcom.org.uk/online-safety/protecting-children/use-of-age-assurance-report-2026); [Engadget](https://www.engadget.com/gaming/robloxs-age-verification-system-is-reportedly-a-trainwreck-220320016.html)
- Ofcom y la Comisión Europea reconocen que la privacidad debe preservarse en la verificación de edad (cumplir obligaciones de protección de datos; EE.UU. COPPA exige consentimiento parental verificable para menores de 13 — mencionado en la demanda multiestatal contra Meta). — [Ofcom](https://www.ofcom.org.uk/online-safety/protecting-children/use-of-age-assurance-report-2026); [Demanda multiestatal](https://oag.ca.gov/system/files/attachments/press-docs/Less-redacted%20complaint%20-%20released.pdf)
- Los chatbots generan respuestas a medida ("plan personalizado"), por lo que un filtro de lista negra o categorías de sitios no cubre bien el riesgo; el investigador de CCDH subraya esa diferencia frente a buscadores. — [AP](https://www.ap.org/news-highlights/spotlights/2025/new-study-sheds-light-on-chatgpts-alarming-interactions-with-teens/)

### Inferences (no fuente directa; razonamiento propio)
- Una herramienta externa es más viable para: restringir qué apps/sitios están disponibles (lista permitida/curada), tiempo, y mostrar contenido curado fuera de plataformas de engagement; menos viable para: moderar contenido dentro de YouTube/Roblox/TikTok/chatbots.
- La función curada/alternativa (ofrecer un entorno propio sin engagement) esquiva la limitación de "no controlar la plataforma", pero requiere que el niño lo prefiera frente a la plataforma original.
- Diseño de privacidad local (procesar en el dispositivo, minimizar datos) mitigaría los riesgos documentados de las apps de control parental.
- Las restricciones a nivel de SO/tiendas de apps dependen de Apple/Google, otros actores con intereses comerciales propios.

### Gaps
- No hallé fuentes sobre limitaciones técnicas específicas de cifrado, APIs de Android/iOS (Screen Time/Family Link) ni sobre la legislación chilena de datos de menores (Ley 21.719 u otras); requiere búsqueda específica.
- No hay estudios que prueben la efectividad de herramientas externas frente a controles de plataforma en niños de 6-12.
