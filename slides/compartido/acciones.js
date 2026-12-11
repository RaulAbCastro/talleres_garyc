(() => {
  "use strict";

  const basePublica = "https://raulabcastro.github.io/talleres_garyc/";

  function contenido(slide, sitio, prepararCopia) {
    const copia = slide.cloneNode(true);
    prepararCopia?.(slide, copia, sitio);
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
    // Elimina líneas vacías y conserva la sangría de los diagramas en texto.
    const texto = copia.textContent.trim().replace(/[ \t]*\n(?:[ \t]*\n)*/g, "\n");
    return {titulo, texto};
  }

  function contextoLaboratorio(slide, {incluirSalida = false} = {}) {
    const tab = slide.querySelector('[role="tab"][aria-selected="true"]');
    if (!tab) return "";
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    if (!panel) return "";
    // Quarto Live guarda el ejemplo original en JSON codificado en base64.
    const fuente = panel.querySelector('script[type$="-contents"]');
    let codigo = panel.querySelector("pre code")?.textContent;
    if (fuente) {
      const bytes = Uint8Array.from(atob(fuente.textContent), c => c.charCodeAt(0));
      codigo = JSON.parse(new TextDecoder().decode(bytes)).code;
    }
    if (!codigo) return "";
    const original = `\n\nCódigo original en ${tab.textContent.trim()}\n${codigo.trim()}`;
    if (!incluirSalida) return original;
    const salida = Array.from(panel.querySelectorAll(".cell-output-stdout pre"))
      .filter(el => el.getClientRects().length > 0)
      .map(el => el.textContent.trim())
      .filter(Boolean).join("\n");
    return salida ? `${original}\n\nSalida visible del laboratorio\n${salida}` : original;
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

  function iniciar({raiz, rutaPublica, crearPrompt, prepararCopia}) {
    const presentacion = document.querySelector(".reveal");
    if (!presentacion || document.querySelector(".acciones-sesion")) return;
    const acciones = document.createElement("nav");
    acciones.className = "acciones-sesion";
    acciones.setAttribute("aria-label", "Acciones de la presentación");
    const sitio = new URL(rutaPublica, basePublica);
    const menu = enlaceSesion("abrir-menu", raiz, "Volver al menú de presentaciones");
    const materiales = [
      ["abrir-temario", new URL("temario.pdf", basePublica).href, "Abrir temario (PDF)"],
      ["abrir-recursos", raiz + "recursos/", "Abrir recursos por sesión"]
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
      const indice = Reveal.getIndices().h;
      const prompt = crearPrompt({
        slide,
        numero: indice + 1,
        total: Reveal.getTotalSlides(),
        enlace: sitio.href + "#/" + (slide.id || indice),
        ...contenido(slide, sitio, prepararCopia)
      });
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

  window.GARyC = {
    contextoLaboratorio,
    iniciarAcciones(opciones) {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => iniciar(opciones), {once: true});
      } else {
        iniciar(opciones);
      }
    }
  };
})();
