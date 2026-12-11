(() => {
  "use strict";

  const repositorio = "https://github.com/RaulAbCastro/talleres_garyc";
  const fuentes = "https://raw.githubusercontent.com/RaulAbCastro/talleres_garyc/main/slides/bienvenida/";

  window.GARyC.iniciarAcciones({
    raiz: "../",
    rutaPublica: "bienvenida/",
    prepararCopia(slide, copia, sitio) {
      copia.querySelectorAll("a[href]").forEach(a => {
        const destino = new URL(a.getAttribute("href"), sitio).href;
        if (a.textContent.trim() !== destino) a.append(` (${destino})`);
      });
      copia.querySelectorAll("div, .card-titulo, .etapa").forEach(el => el.after("\n"));
      copia.querySelectorAll("strong").forEach(el => el.after(" "));
      const grupos = slide.querySelectorAll(".demo-controls");
      copia.querySelectorAll(".demo-controls").forEach((grupo, i) => {
        const originales = grupos[i].querySelectorAll("select, input");
        grupo.querySelectorAll("select, input").forEach((control, j) => {
          const original = originales[j];
          if (original.tagName === "SELECT") {
            control.replaceWith(original.selectedOptions[0].textContent);
          } else {
            if (original.type === "checkbox") {
              control.closest("label").append(original.checked ? " (activada)" : " (desactivada)");
            }
            // El rango de muestra guarda un índice; su output ya muestra el número de clientes.
            control.remove();
          }
        });
        grupo.querySelectorAll("button").forEach(boton => boton.remove());
        grupo.querySelectorAll("label").forEach(etiqueta => etiqueta.after("\n"));
        grupo.replaceWith("\n" + grupo.textContent.trim() + "\n");
      });
      copia.querySelectorAll('.quiz button[aria-pressed="true"]').forEach(boton => {
        boton.prepend("Opción elegida: ");
      });
    },
    crearPrompt({slide, numero, total, titulo, texto, enlace}) {
      const simulacion = slide.querySelector(".concept-demo[data-demo]")
        ? `\nCódigo de la simulación: ${fuentes}animaciones.js`
        : "";

      return `Estoy en «Bienvenida: de los datos a las causas», la sesión de apertura de los talleres GARyC de análisis económico y computacional.
Diapositiva ${numero} de ${total} · ${titulo}
${enlace}

${texto}

El caso conductor usa datos simulados para estudiar si una nueva app de banca móvil hace que más clientes conserven su cuenta que con la app anterior. Las cifras de ese ejemplo son ilustrativas.

Repositorio: ${repositorio}
Fuente de la presentación: ${fuentes}index.qmd${simulacion}

Responde en español como tutor de economía aplicada. Parte de mi pregunta y usa la diapositiva para explicar el concepto. Si pregunto por un efecto causal, ayúdame a precisar el contrafactual y los supuestos que harían válida la comparación. Si comentas un estudio citado, distingue sus hallazgos de los resultados de las simulaciones del taller.

Mi pregunta:\n`;
    }
  });
})();
