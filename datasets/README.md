# Datasets abiertos (Chile)

Descargados el 2026-12-12 desde los sitios oficiales. Datos públicos, sin modificar.

## fiscalia/ — Ministerio Público (boletines estadísticos)
Fuente: https://www.fiscaliadechile.cl/persecucion-penal/estadisticas (SAF).

| Archivo | Contenido |
|---|---|
| `Boletin_Anual_enero_diciembre_2023.xls` | Boletín anual 2023 (61 hojas) |
| `Boletin_institucional_enero_junio_2024.xls` | 1.er semestre 2024 |
| `Boletin_Anual_2024.pdf`, `Boletin_Anual_2025.pdf` | Anuales 2024 y 2025 (solo PDF) |
| `Boletin_institucional_enero_junio_2025_20250703_v1.xlsx`, `Boletin_institucional_enero_septiembre_2025.xlsx` | Parciales 2025 |
| `Catalogo_de_delitos.pdf`, `Notas_metodologicas_boletin.pdf` | Catálogo de delitos y metodología |

Hoja clave: **TB14.1** (víctimas ingresadas por categoría de delito, sexo y tramo etario) y **Ax 1** (códigos de delito).

**Límite importante:** el tramo etario es solo *Menor de edad / Mayor de edad*. No hay corte 6-12 ni categoría "delito digital" ni "grooming" en las tablas; "Delitos sexuales" va agregado. Ene-sep 2025: 22.432 víctimas mujeres y 6.221 hombres menores de edad en delitos sexuales (de 42.526 víctimas totales). Los códigos de delito existen (p. ej. 620 "abuso sexual sin contacto menor 14, art. 366 quáter", 647 "transmisión de imágenes de connotación sexual de menor", 649 "producción de material pornográfico con menor"), pero el boletín no los separa. El aplicativo "Estadística Interactiva" del sitio podría hacerlo; no se descargó.

## supereduc/ — Superintendencia de Educación, denuncias ingresadas 2014-2026
Fuente: https://www.supereduc.cl/denuncias-ingresadas/ (cortes 2014-2023: 2026-03-31; 2024-2025: 2026-09-30; 2026: enero-septiembre; el archivo se llama 20260630 pero trae meses 1 a 9).
Un CSV por año (`;` separador, UTF-8, 1 fila = 1 denuncia). Diccionario y metodología: `Diccionario_y_metodologia_ER_DENUNCIAS.pdf`.

Columnas útiles: `DEN_AMBITO`, `DEN_TEMA`, `DEN_SUBTEMA`, `DEN_FEC_CREACION`, `DEN_ESTADO`, `DEN_TIPO` (quien denuncia), `AFEC_TIPO` (afectado), `AFEC_SEXO`, `AFEC_COD_ENSE2` (nivel de enseñanza del afectado: 1 parvularia, 2 básica, 4 especial, 5 media H-C, 7 media T-P…), `EE_COD_COMUNA`, `DEN_CIBERBULLYING` (1 = sí; solo aplica a maltrato entre estudiantes; vacío en 2014-15).

Conteos por año de denuncias (todas) / con `DEN_CIBERBULLYING`=1 / tema "Situaciones de connotación sexual":
2022: 16.161 / 770 / 1.127 · 2023: 17.323 / 857 / 1.124 · 2024: 19.114 / 915 / 1.219 · 2025: 22.532 / 1.045 / 1.358.
Hay quiebre en 2020-2021 (pandemia, 3.379 y 3.961). Los años 2014-2021 tienen menos columnas.

**Límite importante:** no hay edad exacta. `AFEC_COD_ENSE2 = 2` (educación básica, ~6-13 años) es el mejor proxy para el rango 6-12. Hay que filtrar a mano y declararlo como aproximación. Ciberbullying está marcado por el tema, no por el medio.

**Privacidad:** las columnas `DEN_MRUN`, `AFEC_MRUN`, `SOST_MRUN` son identificadores enmascarados, y `SOST_RUT`/`SOST_NOMBRE` identifican sostenedores. No cruzar ni intentar reidentificar; para análisis, agregar.

## Pendiente (no descargado)
- CEAD / SIED Estadístico (casos policiales desde 2005): https://cead.minsegpublica.gob.cl/sistemas-internos-cead (interfaz web, sin archivo directo).
- INE: estadísticas policiales y judiciales, y microdatos de la II ENUT 2023 (solo personas de 12 años o más; mide uso del tiempo, no mediación digital).
- Servicio de Protección Especializada, Defensoría de la Niñez (Observatorio).
- Fiscalía: "Estadística Interactiva" (aplicativo en línea).

## Verificación y hallazgo: maltrato entre estudiantes (enero-septiembre)
Subtema "Maltrato entre estudiantes (excluye parvulario)". El conteo coincide con el comunicado de Supereduc (3.552 → 3.870, +9%):

| | 2025 ene-sep | 2026 ene-sep |
|---|---|---|
| Entre estudiantes, todos los niveles | 3.552 | 3.870 (+9%) |
| Solo educación básica (`AFEC_COD_ENSE2=2`) | 2.098 | 1.947 (-7%) |
| Todas las denuncias | 14.870 | 14.058 (-5,5%) |

El alza de 2026 no viene de educación básica (6-13 años aprox.): ahí bajó. Viene de otros niveles (media, especial y sin dato). El dataset no distingue agresiones grupales ni golpizas.
