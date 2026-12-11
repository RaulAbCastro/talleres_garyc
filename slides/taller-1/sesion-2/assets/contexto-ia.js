(() => {
  "use strict";

  const repositorio = "https://github.com/RaulAbCastro/talleres_garyc";
  const archivos = "https://raw.githubusercontent.com/RaulAbCastro/talleres_garyc/main/slides/taller-1/sesion-2/";

  window.GARyC.iniciarAcciones({
    raiz: "../../",
    rutaPublica: "taller-1/sesion-2/",
    prepararCopia(slide, copia) {
      copia.querySelectorAll('.quiz button[aria-pressed="true"]').forEach(boton => {
        boton.prepend("Opción elegida: ");
      });
    },
    crearPrompt({slide, numero, total, titulo, texto, enlace}) {
      const laboratorio = window.GARyC.contextoLaboratorio(slide, {incluirSalida: true});
      return `Estoy en los talleres GARyC, Taller 1 de Evaluación de impacto, sesión 2, «Resultados potenciales y sesgo de selección».
Diapositiva ${numero} de ${total} · ${titulo}
${enlace}

${texto}${laboratorio}

El caso pregunta cómo cambia el interés mensual que paga un cliente de tarjeta de crédito al recibir el estado de cuenta estandarizado (ECE). Y₁ e Y₀ son sus intereses con y sin ECE, en pesos de septiembre de 2026.

La tabla de las personas A–H ilustra ambos resultados potenciales y permite comparar asignaciones. El laboratorio usa otra base: una muestra aleatoria de 100 clientes de una población sintética de 500. En el CSV, id_cliente identifica al cliente, recibio_ece indica si recibió el ECE (1 = sí, 0 = no) e intereses es el importe observado. La decisión de pedir el ECE fue voluntaria en esa muestra.

Repositorio: ${repositorio}
Muestra del laboratorio: ${archivos}datos/muestra.csv
R: ${archivos}codigo/sesion-2.R
Python: ${archivos}codigo/sesion-2.py
Stata: ${archivos}codigo/sesion-2.do

Responde en español como tutor de evaluación de impacto. Usa el ejemplo de la diapositiva activa. Si pregunto por una diferencia de medias, distingue la comparación observada, el efecto promedio en los tratados (ATT) y el efecto promedio en toda la población (ATE). Explica qué papel tiene la selección o el sorteo según el diseño. Si pido código para el laboratorio, usa el lenguaje que elegí.

Mi pregunta:\n`;
    }
  });
})();
