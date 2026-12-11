(() => {
  "use strict";

  const sitio = "https://raulabcastro.github.io/talleres_garyc/taller-1/sesion-1/";
  const repositorio = "https://github.com/RaulAbCastro/talleres_garyc";
  const archivos = "https://raw.githubusercontent.com/RaulAbCastro/talleres_garyc/main/slides/taller-1/sesion-1/";

  function laboratorio(slide) {
    const tab = slide.querySelector('[role="tab"][aria-selected="true"]');
    if (!tab) return "";
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    // Quarto Live guarda el ejemplo original en JSON codificado en base64.
    const fuente = panel.querySelector('script[type$="-contents"]');
    let codigo = panel.querySelector("pre code")?.textContent;
    if (fuente) {
      const bytes = Uint8Array.from(atob(fuente.textContent), c => c.charCodeAt(0));
      codigo = JSON.parse(new TextDecoder().decode(bytes)).code;
    }
    return codigo ? `\n\nCódigo original en ${tab.textContent.trim()}\n${codigo.trim()}` : "";
  }

  function contexto(slide) {
    const copia = slide.cloneNode(true);
    const omitir = [
      "script", "style", "aside", ".hidden", "[hidden]", ".panel-tabset",
      ".logo-portada", ".demo-controls", ".observablehq", ".fragment:not(.visible)"
    ];
    copia.querySelectorAll(omitir.join(", ")).forEach(el => el.remove());
    copia.querySelectorAll(".math").forEach(el => {
      const tex = el.querySelector('annotation[encoding="application/x-tex"]');
      if (tex) el.replaceWith(`$${tex.textContent}$`);
    });
    copia.querySelectorAll("img, svg").forEach(el => {
      el.replaceWith(el.getAttribute("alt") || el.getAttribute("aria-label") || "");
    });
    copia.querySelectorAll("tr").forEach(fila => {
      const celdas = Array.from(fila.cells, celda => celda.textContent.trim());
      fila.replaceWith(celdas.join(" | ") + "\n");
    });
    copia.querySelectorAll("br, p, li, button").forEach(el => el.after("\n"));
    const encabezado = copia.querySelector("h2");
    const titulo = encabezado.textContent.replace(/\s+/g, " ").trim();
    encabezado.remove();
    const texto = copia.textContent.trim().replace(/\s*\n\s*/g, "\n");
    const numero = Reveal.getIndices().h + 1;
    const enlace = sitio + "#/" + (slide.id || Reveal.getIndices(slide).h);

    return `Estoy en GARyC, Taller 1 de Evaluación de impacto, sesión 1, «De la muestra a la inferencia».
Diapositiva ${numero} de ${Reveal.getTotalSlides()} · ${titulo}
${enlace}

${texto}${laboratorio(slide)}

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

  function copiarManualmente(texto) {
    const dialogo = document.createElement("dialog");
    const campo = document.createElement("textarea");
    campo.readOnly = true;
    campo.value = texto;
    campo.rows = 12;
    campo.cols = 60;
    campo.style.maxWidth = "70vw";
    campo.setAttribute("aria-label", "Contexto para IA");
    const cerrar = document.createElement("button");
    cerrar.textContent = "Cerrar";
    cerrar.onclick = () => dialogo.close();
    dialogo.onclose = () => dialogo.remove();
    dialogo.append("Copia el texto seleccionado con ⌘C o Ctrl+C.", document.createElement("br"),
      campo, document.createElement("br"), cerrar);
    document.body.append(dialogo);
    dialogo.showModal();
    campo.select();
  }

  function enlaceSesion(clase, destino, etiqueta) {
    const enlace = document.createElement("a");
    enlace.className = clase;
    enlace.href = destino;
    const ayuda = document.createElement("span");
    ayuda.textContent = etiqueta;
    enlace.append(ayuda);
    return enlace;
  }

  function iniciar() {
    const presentacion = document.querySelector(".reveal");
    if (!presentacion || document.querySelector(".acciones-sesion")) return;
    const acciones = document.createElement("nav");
    acciones.className = "acciones-sesion";
    acciones.setAttribute("aria-label", "Acciones de la presentación");
    const menu = enlaceSesion("abrir-menu", "../../", "Volver al menú de presentaciones");
    const materiales = [
      ["abrir-temario", "https://raulabcastro.github.io/talleres_garyc/temario.pdf", "Abrir temario (PDF)"],
      ["abrir-recursos", "../../recursos/", "Abrir recursos por sesión"]
    ];
    const enlaces = materiales.map(([clase, destino, etiqueta]) => {
      const enlace = enlaceSesion(clase, destino, etiqueta);
      enlace.target = "_blank";
      enlace.rel = "noopener";
      return enlace;
    });

    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "copiar-contexto";
    const etiqueta = "Copiar contexto para IA";
    boton.setAttribute("aria-label", etiqueta);
    const aviso = document.createElement("span");
    aviso.setAttribute("role", "status");
    aviso.textContent = etiqueta;
    boton.append(aviso);
    acciones.append(menu, ...enlaces, boton);
    presentacion.prepend(acciones);

    let temporizador;
    function restaurar() {
      clearTimeout(temporizador);
      boton.classList.remove("copiado");
      aviso.textContent = etiqueta;
    }
    Reveal.on("slidechanged", restaurar);
    boton.addEventListener("click", async event => {
      event.stopPropagation();
      if (event.detail > 0) boton.blur();
      const slide = Reveal.getCurrentSlide();
      const prompt = contexto(slide);
      restaurar();
      try {
        await navigator.clipboard.writeText(prompt);
      } catch {
        copiarManualmente(prompt);
        return;
      }
      if (slide !== Reveal.getCurrentSlide()) return;
      boton.classList.add("copiado");
      aviso.textContent = "¡Prompt copiado!";
      temporizador = setTimeout(restaurar, 2000);
    });
  }

  document.addEventListener("DOMContentLoaded", iniciar, { once: true });
})();
