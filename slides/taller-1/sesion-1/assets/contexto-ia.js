(() => {
  "use strict";

  const repositorio = "https://github.com/RaulAbCastro/talleres_garyc";
  const archivos = "https://raw.githubusercontent.com/RaulAbCastro/talleres_garyc/main/slides/taller-1/sesion-1/";

  function crearPrompt({slide, numero, total, titulo, texto, enlace}) {
    return `Estoy en GARyC, Taller 1 de Evaluación de impacto, sesión 1, «De la muestra a la inferencia».
Diapositiva ${numero} de ${total} · ${titulo}
${enlace}

${texto}${window.GARyC.contextoLaboratorio(slide)}

El caso usa datos sintéticos de septiembre de 2026. De 12,000 clientes con una cuenta cada uno se seleccionaron 480 al azar. saldo_promedio_miles y abonos_miles se expresan en miles de MXN. recibe_nomina indica si el cliente recibió nómina y n_pagos_debito cuenta los pagos con tarjeta de débito.

Repositorio ${repositorio}
Muestra ${archivos}datos/muestra.csv
Población ${archivos}datos/poblacion_saldos.csv
R ${archivos}codigo/sesion-1.R
Python ${archivos}codigo/sesion-1.py
Stata ${archivos}codigo/sesion-1.do

Responde en español como tutor de estadística y econometría. Usa la notación del taller, explica la intuición y los supuestos y distingue asociación de causalidad. Si necesito código, usa el lenguaje elegido. Si te falta algún archivo, pídemelo antes de dar resultados que dependan de él.

Mi pregunta:\n`;
  }

  window.GARyC.iniciarAcciones({raiz: "../../", rutaPublica: "taller-1/sesion-1/", crearPrompt});
})();
