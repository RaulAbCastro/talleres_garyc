# Guía docente · Bienvenida a los talleres

Sesión de apertura, previa a la sesión 1 del Taller 1. Presenta qué es el curso,
distingue predecir de medir efectos e introduce la inferencia causal. Cierra con
el puente al repaso de estimación e inferencia.

Son **45 diapositivas** para unos 66 minutos, incluidos los dos videos. No hay
laboratorios de R, Python o Stata: las cuatro animaciones se ejecutan en el
navegador sin descargar entornos. Las notas del expositor (`S`) traen los
tiempos y las preguntas de cada diapositiva.

## Objetivo

Al terminar, cada participante puede explicar por qué una diferencia observada
entre dos grupos no es, sin más, un efecto causal, y distinguir si la duda sobre
un resultado es de identificación o de estimación.

## Ritmo

| Minutos | Bloque | Diapositivas |
|---|---|---|
| 0 a 12 | Apertura, dos videos y pregunta al grupo | 1 a 4 |
| 12 a 20 | El curso: qué es, preguntas, método, uso de la IA generativa, ruta y materiales | 5 a 11 |
| 20 a 41 | Dos enfoques ante un problema con datos y la era de la IA generativa | 12 a 24 |
| 41 a 66 | Introducción a la inferencia causal y tira cómica de xkcd | 25 a 41 |
| Cierre | Ideas principales, puente al repaso y recursos | 42 a 45 |

Los videos son de Marginal Revolution University y están en inglés. El primero
dura unos cuatro minutos y medio según un listado de terceros; la duración del
segundo no se pudo comprobar. Si el tiempo apremia, estas diapositivas admiten
una lectura rápida sin perder el argumento: «La ruta», «Materiales sugeridos»,
«A veces se complementan, a veces se oponen», «Otros lenguajes para hablar de
causalidad» y «Recursos adicionales».

## Ejemplo conductor

Pregunta: si un banco lanza una app de banca móvil claramente mejor, ¿conserva a
más clientes de los que habría conservado con la app anterior? Interesa a un
área de competencia porque la retención puede subir por calidad o por mayores
costos de cambio, y cada mecanismo tiene implicaciones distintas.

Todo es simulado. No hay un banco, una app ni clientes reales detrás.

### Población de las animaciones 2 y 4

Tres tipos de cliente con resultados potenciales fijos (1 = conserva la cuenta):

| Tipo | Con la app anterior | Con la nueva | Proporción | Probabilidad de adoptar si decide |
|---|---:|---:|---:|---:|
| Se queda con cualquier app | 1 | 1 | 50% | 0.80 |
| Se queda solo con la nueva | 0 | 1 | 20% | 0.575 |
| Se va con cualquier app | 0 | 0 | 30% | 0.20 |

- Efecto promedio verdadero: **+20 puntos porcentuales** (de 50% a 70%).
- Cuando cada cliente decide: retención de 89.6% entre quienes adoptan y de
  23.5% entre quienes no. Diferencia observada esperada: **+66.0 pp**.
- De quienes adoptan, 69.6% se habría quedado con la app anterior. Sesgo de
  selección: 69.6% − 23.5% = **+46.0 pp**. Por tanto 66.0 = 20.0 + 46.0.
- La probabilidad de adoptar del segundo tipo (0.575) iguala la proporción total
  de adoptantes. Así, el efecto entre quienes adoptan coincide con el efecto
  promedio y la igualdad se puede enseñar sin distinguir todavía entre ambos.
- Con sorteo (probabilidad 0.5 para todos) la diferencia esperada es +20 pp.

La animación 2 usa 60 clientes fijos (30, 12 y 18 por tipo). Una sola
asignación varía bastante; el promedio de 30 se acerca a +66 pp o a +20 pp según
el modo. La animación 4 extrae muestras de 100 a 100,000 clientes de la misma
población y dibuja el intervalo de confianza de 95% de la diferencia de
proporciones.

### Población de la animación 1

Sesenta clientes; la mitad recibe su nómina en el banco. La nómina eleva a la
vez las sesiones en la app y el saldo. El efecto fijado de una sesión adicional
es 0.15 mil MXN. La recta ajustada tiene pendiente 0.98 y reproduce 74% de la
variación del saldo: anticipa +9.8 mil MXN por diez sesiones más, frente a +1.5
al intervenir.

### Población de la animación 3

Doscientos clientes en ocho niveles de uso. El promedio verdadero del saldo es
4 + 20·(1 − e^(−x/9)) mil MXN, con ruido normal de desviación 3. La recta de
regresión tiene pendiente 0.48.

Las semillas están fijas en `animaciones.js`. Para comprobar las cifras sin
navegador, desde esta carpeta:

```bash
node -e 'const m = require("./animaciones.js"); console.log(m.expected("eligen"), m.expected("sorteo"))'
```

## Preguntas de seguimiento

- Tras los videos: ¿qué comparación usarían para evaluar una decisión reciente de
  su área? Anotar las respuestas y volver a ellas en «De cada cliente al grupo».
- Animación 1: antes de intervenir, ¿cuánto subirá el saldo? Después, ¿qué
  variable explica la diferencia entre el pronóstico y lo ocurrido?
- Animación 2: ¿por qué la diferencia observada es tan grande cuando los
  clientes deciden? ¿Qué tipo de cliente adopta más la app?
- Mecanismo: ¿qué dato adicional distinguiría calidad de costos de cambio?
- Teoría de cambio: ¿cuál es el eslabón más frágil de la cadena?
- Animación 4: con cien mil clientes y un intervalo estrecho, ¿ya sabemos el
  efecto?

## Fuentes citadas

Los datos de las citas se comprobaron el 9 de diciembre de 2026.

- Angrist y Pischke (2010). «The Credibility Revolution in Empirical Economics».
  *Journal of Economic Perspectives* 24(2), 3-30.
- Athey (2017). «Beyond Prediction: Using Big Data for Policy Problems».
  *Science* 355(6324), 483-485.
- Breiman (2001). «Statistical Modeling: The Two Cultures». *Statistical
  Science* 16(3), 199-231.
- Haavelmo (1943). «The Statistical Implications of a System of Simultaneous
  Equations». *Econometrica* 11(1), 1-12.
- Holland (1986). «Statistics and Causal Inference». *Journal of the American
  Statistical Association* 81(396), 945-960.
- Imbens (2020). «Potential Outcome and Directed Acyclic Graph Approaches to
  Causality». *Journal of Economic Literature* 58(4), 1129-1179.
- Becker, Rush, Barnes y Rein (2025). «Measuring the Impact of Early-2025 AI on
  Experienced Open-Source Developer Productivity». METR, arXiv:2507.09089.
  Ensayo aleatorizado: 16 programadores y 246 tareas; con IA tardaron 19% más,
  esperaban ser 24% más rápidos y al terminar creían haberlo sido 20%.
- Brynjolfsson, Li y Raymond (2025). «Generative AI at Work». *Quarterly
  Journal of Economics* 140(2), 889-942. Despliegue escalonado entre unos 5,000
  agentes de atención a clientes; cerca de 15% más casos resueltos por hora.
- Kleinberg, Ludwig, Mullainathan y Obermeyer (2015). «Prediction Policy
  Problems». *American Economic Review* 105(5), 491-495.
- LaLonde (1986). «Evaluating the Econometric Evaluations of Training Programs
  with Experimental Data». *American Economic Review* 76(4), 604-620.
- Leamer (1983). «Let's Take the Con Out of Econometrics». *American Economic
  Review* 73(1), 31-43. La cita textual está en la página 37 y se comprobó a
  través de Angrist y Pischke (2010).
- Munroe. *Correlation*, [xkcd 552](https://xkcd.com/552/). Imagen incluida en
  `assets/` con atribución, bajo licencia CC BY-NC 2.5 (uso no comercial).
- Mullainathan y Spiess (2017). «Machine Learning: An Applied Econometric
  Approach». *Journal of Economic Perspectives* 31(2), 87-106.
- Noy y Zhang (2023). «Experimental Evidence on the Productivity Effects of
  Generative Artificial Intelligence». *Science* 381(6654), 187-192. Sorteo
  entre 453 profesionales: 40% menos tiempo y 18% más calidad.
- Pearl (2009). *Causality*. 2.ª ed., Cambridge University Press. La expresión
  *curve fitting* procede de su entrevista en *Quanta Magazine* (15 de mayo de
  2018); en la diapositiva se parafrasea.
- Pearl y Mackenzie (2018). *The Book of Why*. Basic Books.
- Polack y coautores (2020). «Safety and Efficacy of the BNT162b2 mRNA Covid-19
  Vaccine». *New England Journal of Medicine* 383, 2603-2615. Se aleatorizó a
  43,548 participantes; 8 casos con la vacuna y 162 con placebo a partir de
  siete días después de la segunda dosis.
- Richardson y Troost (2009). «Monetary Intervention Mitigated Banking Panics
  during the Great Depression». *Journal of Political Economy* 117(6).
- Rubin (1974). «Estimating Causal Effects of Treatments in Randomized and
  Nonrandomized Studies». *Journal of Educational Psychology* 66(5), 688-701.
- Simon (1971). «Designing Organizations for an Information-Rich World». En
  Greenberger (ed.), *Computers, Communications, and the Public Interest*.
- Varian (2014). «Big Data: New Tricks for Econometrics». *Journal of Economic
  Perspectives* 28(2), 3-28.

La diapositiva «La opinión de un modelo de lenguaje» condensa la respuesta que
dio Claude Fable 5.2, modelo de Anthropic, al preparar esta sesión el 9 de
diciembre de 2026. Es una opinión para discutir, no una fuente. Las
diapositivas no nombran la herramienta institucional de IA: el expositor la
menciona de palabra.

## Pendientes

- Ampliar «Recursos adicionales» con la lista de lecturas, videos y podcasts del
  curso.
- Precisar en «Cómo lo vamos a hacer» la forma de agendar las sesiones
  individuales de preguntas y respuestas.
