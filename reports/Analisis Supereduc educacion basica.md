# Supereduc: denuncias de educación básica (proxy 6-12)

Fuente: `datasets/supereduc/` (CSV 2014-2026). Script reproducible: `datasets/supereduc/analisis_basica.py` (solo Python estándar, ejecutar dentro de esa carpeta). Proxy de edad: `AFEC_COD_ENSE2 = 2` (educación básica, aprox. 6-13 años). Se compara enero-septiembre para que 2026 sea comparable. Son denuncias, no hechos: miden lo que llegó a Supereduc.

## Lo que sí se sostiene
- **La básica es el nivel con más denuncias.** Ene-sep 2025: 6.775 de 14.870 (46%). En convivencia: 5.712 de 11.077 (52%).
- **El que denuncia es casi siempre el adulto.** Básica 2025: 9.372 de 10.612 denuncias vienen de apoderados (88%); solo 682 de estudiantes. Esto coincide con la premisa de que quien actúa es el cuidador.
- **Connotación sexual en básica sube año a año (completo):** 643 (2022), 662 (2023), 711 (2024), 803 (2025). Ene-sep 2026: 420, vs 538 en 2025. En 2025, 435 de 538 eran "entre estudiantes" y 103 "de adulto a estudiante".
- **Ciberbullying:** en maltrato entre estudiantes, el flag lo tienen 13,9% de los casos de básica (461 de 3.323 en 2025), 30,8% en media científico-humanista y 24,3% en media técnica. Es más frecuente en mayores, pero en cifras absolutas básica aporta 461 casos, lo mismo que media HC y TP sumados menos 38.
- **Maltrato entre estudiantes en básica, serie anual:** 3.236 (2022), 2.708 (2023), 2.884 (2024), 3.323 (2025).

## Corrección importante a lo que dijimos antes
Antes se dijo que en 2026 el maltrato entre estudiantes "bajó 7% en básica" y que el alza de 9% venía de otros niveles. **Eso no es confiable.**

Maltrato entre estudiantes, ene-sep, por nivel del afectado:

| Nivel | 2025 | 2026 |
|---|---|---|
| Básica | 2.098 | 1.947 |
| Media HC | 939 | 959 |
| Media TP | 217 | 229 |
| **Sin dato de nivel** | **249** | **693** |
| Total | 3.552 | 3.870 |

- La suma de los niveles conocidos casi no cambia. Todo el aumento (+318) lo explica "sin dato" (+444).
- Es probable que sea falta de registro por corte reciente (casos de 2026 aún sin completar). No lo podemos confirmar con estos datos.
- Si se atribuyera todo "sin dato" a básica, básica subiría de 2.347 a 2.640 (+12%). Si no, bajaría. **No se puede concluir la dirección para básica en 2026.**
- Además, quien denuncia cambió: denuncias de apoderados y autoridades suben fuerte (de 124 a 321 y de 94 a 324), y las de estudiantes bajan (3.284 a 3.151).

**Qué se puede decir:** hay más denuncias de maltrato entre estudiantes en 2026 (+9%), pero el dato por nivel es incompleto y no permite saber si sube en 6-12. Ninguna variable distingue golpizas ni agresiones grupales.

## Limitaciones
- Básica incluye hasta ~13 años; no hay edad exacta.
- No se distingue el medio (presencial o digital) salvo el flag de ciberbullying, que solo aplica a maltrato entre estudiantes.
- No se analizó la variable de sexo del afectado: no confirmé qué significan los códigos 1 y 2 en el diccionario.
- Años 2014-2021 tienen otro esquema de columnas y caen en 2020-2021 por la pandemia. Comparamos desde 2022.
