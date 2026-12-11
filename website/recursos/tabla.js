(() => {
  "use strict";

  const formulario = document.querySelector("#filtros");
  const buscar = document.querySelector("#buscar");
  const adicionales = document.querySelector("#adicionales");
  const anadir = document.querySelector("#anadir");
  const columnas = document.querySelector("#columnas");
  const plantillaFiltro = document.querySelector("#plantilla-filtro");
  const tabla = document.querySelector("table");
  const marco = document.querySelector(".marco");
  const encabezados = [...tabla.tHead.rows[0].cells];
  const pagina = document.querySelector("#pagina");
  const anterior = document.querySelector("#anterior");
  const siguiente = document.querySelector("#siguiente");
  const navegacion = document.querySelector(".paginacion");
  const limpiar = document.querySelector("#limpiar");
  const completa = document.querySelector("#completa");
  const porPagina = 25;
  let numeroPagina = 1;

  function normalizar(texto) {
    return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  const registros = [...tabla.tBodies[0].rows].map(fila => {
    const valores = [...fila.cells].map(celda => celda.dataset.valor);
    const opciones = Object.fromEntries(encabezados.map((celda, indice) => {
      const campo = celda.dataset.campo;
      const valor = valores[indice];
      const etiquetas = ["Topics", "Sessions"].includes(campo) ? valor.split(";").map(s => s.trim()) : [valor];
      return [campo, etiquetas];
    }));
    return {fila, opciones, texto: normalizar(valores.join(" "))};
  });
  let resultados = registros;

  function nombreSesion(codigo) {
    if (codigo === "Kickoff") return "Bienvenida (Kickoff)";
    const partes = /^C(\d+)-S(\d+)$/.exec(codigo);
    return partes ? `Taller ${partes[1]} · Sesión ${partes[2]} (${codigo})` : codigo;
  }

  const opcionesPorCampo = new Map();
  for (const celda of encabezados) {
    const campo = celda.dataset.campo;
    const valores = [...new Set(registros.flatMap(r => r.opciones[campo]))];
    valores.sort((a, b) => {
      if (!a || !b) return Number(!a) - Number(!b);
      if (campo === "Year") return Number(b) - Number(a);
      if (campo === "Sessions") return nombreSesion(a).localeCompare(nombreSesion(b), "es", {numeric: true});
      return a.localeCompare(b, "es");
    });
    opcionesPorCampo.set(campo, valores.map(valor => {
      const nombre = campo === "Sessions" ? nombreSesion(valor) : valor;
      return new Option(nombre || "Sin dato", valor);
    }));
  }

  function mostrarPagina() {
    const total = resultados.length;
    const paginas = Math.ceil(total / porPagina);
    const inicio = (numeroPagina - 1) * porPagina;
    const visibles = new Set(resultados.slice(inicio, inicio + porPagina));
    for (const registro of registros) registro.fila.hidden = !visibles.has(registro);
    const conteo = total === registros.length ? `${total} recursos` : `${total} de ${registros.length} recursos`;
    document.querySelector("#conteo").textContent = conteo;
    document.querySelector("#vacio").hidden = total > 0;
    pagina.textContent = `Página ${numeroPagina} de ${paginas}`;
    anterior.disabled = numeroPagina === 1;
    siguiente.disabled = numeroPagina >= paginas;
    navegacion.hidden = paginas <= 1;
  }

  function filtrar() {
    const palabras = normalizar(buscar.value.trim()).split(/\s+/).filter(Boolean);
    const filtros = [...formulario.querySelectorAll("select[data-filtro]")];
    const activos = filtros.filter(select => select.selectedIndex > 0)
      .map(select => [select.dataset.filtro, select.value]);
    const candidatos = registros.filter(r => palabras.every(p => r.texto.includes(p)));
    function coincide(registro, excepto) {
      return activos.every(([campo, valor]) => campo === excepto || registro.opciones[campo].includes(valor));
    }
    resultados = candidatos.filter(r => coincide(r));

    // Cada lista respeta los demás filtros y permite cambiar su propia selección.
    for (const select of filtros) {
      const campo = select.dataset.filtro;
      const elegida = select.selectedOptions[0];
      const disponibles = new Set(candidatos.filter(r => coincide(r, campo)).flatMap(r => r.opciones[campo]));
      const opciones = opcionesPorCampo.get(campo).filter(opcion => disponibles.has(opcion.value) || opcion === elegida);
      select.replaceChildren(select.options[0], ...opciones);
      // La opción «Sin dato» y la opción «Todos» comparten un valor vacío.
      elegida.selected = true;
    }
    numeroPagina = 1;
    limpiar.hidden = !palabras.length && !activos.length && !adicionales.childElementCount;
    mostrarPagina();
  }

  function cambiarPagina(paso) {
    numeroPagina += paso;
    mostrarPagina();
    marco.focus({preventScroll: true});
    document.querySelector(".controles").scrollIntoView({block: "start"});
  }

  function mostrarColumnas(abrir) {
    columnas.hidden = !abrir;
    anadir.setAttribute("aria-expanded", String(abrir));
  }

  const principales = new Set([...formulario.querySelectorAll("[data-filtro]")].map(el => el.dataset.filtro));
  for (const celda of encabezados) {
    const campo = celda.dataset.campo;
    if (principales.has(campo)) continue;
    const nombre = celda.textContent;
    const opcion = document.createElement("button");
    opcion.type = "button";
    opcion.textContent = nombre;
    columnas.append(opcion);
    opcion.addEventListener("click", () => {
      const grupo = plantillaFiltro.content.firstElementChild.cloneNode(true);
      const select = grupo.querySelector("select");
      select.dataset.filtro = campo;
      grupo.querySelector("span").textContent = nombre;
      const quitar = grupo.querySelector(".quitar");
      quitar.setAttribute("aria-label", "Quitar filtro de " + nombre);
      quitar.addEventListener("click", () => {
        grupo.remove();
        opcion.hidden = false;
        anadir.disabled = false;
        filtrar();
        anadir.focus();
      });
      adicionales.append(grupo);
      opcion.hidden = true;
      anadir.disabled = !columnas.querySelector("button:not([hidden])");
      mostrarColumnas(false);
      filtrar();
      select.focus();
    });
  }
  anadir.addEventListener("click", () => mostrarColumnas(columnas.hidden));
  formulario.addEventListener("keydown", evento => {
    if (evento.key === "Escape" && !columnas.hidden) {
      mostrarColumnas(false);
      anadir.focus();
    }
  });
  formulario.addEventListener("submit", evento => evento.preventDefault());
  formulario.addEventListener("change", filtrar);
  buscar.addEventListener("input", filtrar);
  limpiar.addEventListener("click", () => {
    formulario.reset();
    adicionales.replaceChildren();
    for (const opcion of columnas.children) opcion.hidden = false;
    anadir.disabled = false;
    mostrarColumnas(false);
    filtrar();
    buscar.focus();
  });
  anterior.addEventListener("click", () => cambiarPagina(-1));
  siguiente.addEventListener("click", () => cambiarPagina(1));
  completa.addEventListener("change", () => {
    marco.classList.toggle("vista-resumida", !completa.checked);
    marco.scrollLeft = 0;
  });
  marco.classList.toggle("vista-resumida", !completa.checked);
  formulario.hidden = false;
  document.querySelector(".acciones").hidden = false;
  filtrar();
})();
