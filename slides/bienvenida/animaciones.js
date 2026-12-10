/* Explicadores de la bienvenida. Todas las poblaciones son simuladas e ilustrativas. */
(() => {
  "use strict";

  // ---------- Operaciones sin DOM: se pueden comprobar con Node ----------
  const mean = values => values.reduce((a, b) => a + b, 0) / values.length;
  function rng(seed) {
    return () => {
      let t = seed += 0x6D2B79F5;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function normal(random) {
    return Math.sqrt(-2 * Math.log(Math.max(random(), Number.EPSILON)))
      * Math.cos(2 * Math.PI * random());
  }
  function fitLine(points) {
    const mx = mean(points.map(p => p[0])), my = mean(points.map(p => p[1]));
    let sxx = 0, sxy = 0, syy = 0;
    points.forEach(([x, y]) => { sxx += (x - mx) ** 2; sxy += (x - mx) * (y - my); syy += (y - my) ** 2; });
    if (!sxx || !syy) throw new Error("Se necesita variación en X y en Y");
    const slope = sxy / sxx;
    return {intercept: my - slope * mx, slope, r2: sxy * sxy / (sxx * syy), mx, my};
  }
  const critical95 = 1.959963984540054;

  // Tres tipos de cliente con resultados potenciales fijos: y0 con la app
  // anterior, y1 con la nueva (1 = conserva su cuenta). `adopt` es la
  // probabilidad de adoptar la app cuando cada cliente decide. Se eligió para
  // que el efecto entre quienes adoptan coincida con el efecto promedio (20 pp).
  const TYPES = [
    {key: "arraigado", y0: 1, y1: 1, share: 0.5, adopt: 0.8},
    {key: "app", y0: 0, y1: 1, share: 0.2, adopt: 0.575},
    {key: "movil", y0: 0, y1: 0, share: 0.3, adopt: 0.2}
  ];
  const trueEffect = TYPES.reduce((sum, type) => sum + type.share * (type.y1 - type.y0), 0);
  const adoption = (type, mode) => mode === "sorteo" ? 0.5 : type.adopt;
  const treated = (type, mode, random) => random() < adoption(type, mode);
  function expected(mode) {
    let w1 = 0, s1 = 0, w0 = 0, s0 = 0, base1 = 0;
    TYPES.forEach(type => {
      const p = adoption(type, mode);
      w1 += type.share * p; s1 += type.share * p * type.y1; base1 += type.share * p * type.y0;
      w0 += type.share * (1 - p); s0 += type.share * (1 - p) * type.y0;
    });
    const p1 = s1 / w1, p0 = s0 / w0;
    // diferencia observada = efecto en quienes reciben la app + sesgo de selección
    return {p1, p0, diff: p1 - p0, effectOnTreated: p1 - base1 / w1, selection: base1 / w1 - p0};
  }
  function summarize(n1, s1, n0, s0) {
    if (!n1 || !n0) return null;
    const p1 = s1 / n1, p0 = s0 / n0, diff = p1 - p0;
    const se = Math.sqrt(p1 * (1 - p1) / n1 + p0 * (1 - p0) / n0);
    return {n1, s1, n0, s0, p1, p0, diff, se, lo: diff - critical95 * se, hi: diff + critical95 * se};
  }
  function compare(units) {
    let n1 = 0, s1 = 0, n0 = 0, s0 = 0;
    units.forEach(({type, d}) => { if (d) { n1++; s1 += type.y1; } else { n0++; s0 += type.y0; } });
    return summarize(n1, s1, n0, s0);
  }
  function drawSample(n, mode, random) {
    let n1 = 0, s1 = 0, n0 = 0, s0 = 0;
    const cut1 = TYPES[0].share, cut2 = cut1 + TYPES[1].share;
    for (let i = 0; i < n; i++) {
      const u = random();
      const type = u < cut1 ? TYPES[0] : u < cut2 ? TYPES[1] : TYPES[2];
      if (treated(type, mode, random)) { n1++; s1 += type.y1; } else { n0++; s0 += type.y0; }
    }
    return summarize(n1, s1, n0, s0);
  }
  // Uso de la app y saldo: la nómina (z) mueve ambas variables; el efecto de
  // una sesión adicional sobre el saldo se fija en usageEffect.
  const usageEffect = 0.15, usageShift = 10;
  function appUsage(random, n = 60) {
    return Array.from({length: n}, (_, i) => {
      const z = i % 2;
      const x = Math.min(33, Math.max(1, (z ? 22 : 8) + (z ? 4 : 3) * normal(random)));
      const y = Math.max(0.6, 6 + 14 * z + usageEffect * x + 2.2 * normal(random));
      return {x, y, z};
    });
  }
  const cefLevels = [2, 6, 10, 14, 18, 22, 26, 30];
  const cefTruth = x => 4 + 20 * (1 - Math.exp(-x / 9));
  function cefData(random, perGroup = 25) {
    return cefLevels.flatMap(x => Array.from({length: perGroup}, () => ({
      x, jitter: (random() - 0.5) * 2.4, y: Math.max(0.4, cefTruth(x) + 3 * normal(random))
    })));
  }
  const mathematics = {mean, rng, normal, fitLine, TYPES, trueEffect, expected, compare, drawSample, appUsage, cefData, cefLevels, cefTruth, usageEffect, usageShift};
  if (typeof module !== "undefined" && module.exports) module.exports = mathematics;
  if (typeof document === "undefined") return;

  // ---------- Utilidades de dibujo ----------
  const NS = "http://www.w3.org/2000/svg";
  const palette = {ink: "#1B2A4A", teal: "#007279", amber: "#B26A00", grey: "#B5C0CD", miss: "#B24735", muted: "#5D6D7E", soft: "#F3F6F8"};
  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const format = (value, digits = 2) => value.toLocaleString("es-MX", {minimumFractionDigits: digits, maximumFractionDigits: digits});
  const signed = (value, digits = 1) => `${value < 0 ? "−" : "+"}${format(Math.abs(value), digits)}`;
  const pp = (proportion, digits = 0) => `${signed(100 * proportion, digits)} pp`;
  const pct = proportion => `${format(100 * proportion, 0)}%`;
  const controllers = [];
  let instance = 0;

  function node(tag, attrs = {}, content = null) {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, String(value)));
    if (content !== null) el.textContent = content;
    return el;
  }
  function add(parent, tag, attrs, content) { const el = node(tag, attrs, content); parent.append(el); return el; }
  function text(parent, x, y, value, attrs = {}) {
    return add(parent, "text", {x, y, fill: palette.ink, "font-size": 18, ...attrs}, value);
  }
  function line(parent, x1, y1, x2, y2, attrs = {}) {
    return add(parent, "line", {x1, y1, x2, y2, stroke: palette.grey, "stroke-width": 1, ...attrs});
  }
  function xAxis(svg, scale, values, left, right, bottom, label, formatter = value => format(value, 0)) {
    line(svg, left, bottom, right, bottom, {stroke: palette.ink});
    values.forEach(value => {
      line(svg, scale(value), bottom, scale(value), bottom + 5, {stroke: palette.ink});
      text(svg, scale(value), bottom + 25, formatter(value), {"text-anchor": "middle"});
    });
    text(svg, (left + right) / 2, bottom + 50, label, {"text-anchor": "middle"});
  }
  function base(root, {caption, controls, note, label, viewHeight = 338}) {
    root.dataset.demoReady = "true";
    root.innerHTML = `<p class="demo-caption">${caption}</p><div class="demo-controls">${controls}</div><svg class="demo-chart" viewBox="0 0 1100 ${viewHeight}" style="aspect-ratio:1100/${viewHeight}" role="img" aria-label="${label}"></svg><p class="demo-metrics" aria-live="polite" aria-atomic="true"></p><p class="demo-note">${note}</p>`;
    root.addEventListener("keydown", event => {
      if (event.key !== "Escape" && event.target.closest("input, select, button")) event.stopPropagation();
    });
    return {svg: root.querySelector("svg"), metrics: root.querySelector(".demo-metrics")};
  }
  function visible(root) {
    const slide = root.closest("section.slide");
    return !document.hidden && root.getClientRects().length > 0 && (!slide || slide.classList.contains("present") || !window.Reveal);
  }
  function sequence(root, button, step, count, delay = 420) {
    let timer = null, remaining = 0;
    const label = button.textContent;
    const pause = () => { window.clearTimeout(timer); timer = null; button.textContent = label; button.setAttribute("aria-pressed", "false"); };
    const tick = () => {
      if (!visible(root) || remaining <= 0 || step() === false) { pause(); return; }
      remaining -= 1;
      timer = window.setTimeout(tick, reducedMotion() ? Math.max(delay, 600) : delay);
    };
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => {
      if (timer !== null) { pause(); return; }
      remaining = count(); button.textContent = "Pausar"; button.setAttribute("aria-pressed", "true"); tick();
    });
    controllers.push({root, pause});
    return pause;
  }

  // ---------- 1 · Predecir no es intervenir ----------
  function prediccion(root) {
    const {svg, metrics} = base(root, {
      caption: "Simulación ilustrativa de 60 clientes; no son datos de un banco.",
      controls: `<button type="button" data-action="fit">1 · Ajustar recta de pronóstico</button><button type="button" data-action="act">2 · Intervenir: +${usageShift} sesiones</button><label><input type="checkbox" data-action="groups"> Ver quién recibe su nómina aquí</label><button type="button" data-action="reset">Reiniciar</button>`,
      note: `En la simulación fijamos nosotros el efecto de usar más la app: ${format(usageEffect)} mil MXN de saldo por sesión adicional. El resto de la relación viene de una causa común, que la casilla revela.`,
      label: "Nube de clientes: sesiones en la app y saldo promedio, con una recta de pronóstico y el resultado de intervenir"
    });
    const data = appUsage(rng(31)), fitted = fitLine(data.map(d => [d.x, d.y]));
    const groups = root.querySelector('[data-action="groups"]');
    const bottom = 282, x = value => 80 + value / 45 * 960, y = value => bottom - value / 35 * 254;
    let showLine = false, progress = 0, frame = null;
    const stop = () => { if (frame !== null) cancelAnimationFrame(frame); frame = null; };
    controllers.push({root, pause: stop});

    function draw() {
      svg.replaceChildren();
      [0, 10, 20, 30].forEach(value => {
        line(svg, 80, y(value), 1040, y(value), {stroke: "#DDE3E9"});
        text(svg, 70, y(value) + 6, value, {"text-anchor": "end"});
      });
      text(svg, 80, 16, "Saldo promedio en el banco (miles de MXN)");
      if (progress > 0) data.forEach(d => add(svg, "circle", {cx: x(d.x), cy: y(d.y), r: 5.5, fill: palette.grey, opacity: .4}));
      if (showLine) line(svg, x(0), y(fitted.intercept), x(45), y(Math.min(35, fitted.intercept + fitted.slope * 45)), {stroke: palette.ink, "stroke-width": 3});
      data.forEach(d => add(svg, "circle", {
        cx: x(d.x + usageShift * progress), cy: y(d.y + usageEffect * usageShift * progress), r: 6,
        fill: groups.checked && d.z ? palette.ink : palette.teal, opacity: .9
      }));
      if (groups.checked) {
        add(svg, "circle", {cx: 770, cy: bottom - 56, r: 6, fill: palette.ink});
        text(svg, 784, bottom - 50, "Recibe su nómina en este banco", {"font-size": 17});
        add(svg, "circle", {cx: 770, cy: bottom - 30, r: 6, fill: palette.teal});
        text(svg, 784, bottom - 24, "No la recibe en este banco", {"font-size": 17});
      }
      if (progress > 0) {
        const x0 = x(fitted.mx), y0 = y(fitted.my), x1 = x(fitted.mx + usageShift * progress);
        line(svg, x0, y0, x1, y(fitted.my + fitted.slope * usageShift * progress), {stroke: palette.amber, "stroke-width": 4, "stroke-dasharray": "9 5"});
        line(svg, x0, y0, x1, y(fitted.my + usageEffect * usageShift * progress), {stroke: palette.miss, "stroke-width": 4});
        add(svg, "circle", {cx: x0, cy: y0, r: 6, fill: "white", stroke: palette.ink, "stroke-width": 2});
        line(svg, 100, 44, 150, 44, {stroke: palette.amber, "stroke-width": 4, "stroke-dasharray": "9 5"});
        text(svg, 160, 50, `Lo que anticipaba la recta: ${signed(fitted.slope * usageShift)} mil MXN`, {"font-size": 17});
        line(svg, 100, 70, 150, 70, {stroke: palette.miss, "stroke-width": 4});
        text(svg, 160, 76, `Lo que ocurre al intervenir: ${signed(usageEffect * usageShift)} mil MXN`, {"font-size": 17});
      }
      xAxis(svg, x, [0, 10, 20, 30, 40], 80, 1040, bottom, "Sesiones en la app por mes");
      if (progress >= 1) {
        metrics.textContent = `La recta anticipaba ${signed(fitted.slope * usageShift)} mil MXN por cliente; al intervenir el saldo cambia ${signed(usageEffect * usageShift)} mil MXN. La recta sirve para pronosticar quién tiene más saldo, no para saber qué pasa si cambiamos el uso.`;
      } else if (showLine) {
        metrics.textContent = `Recta de pronóstico: ${signed(fitted.slope, 2)} mil MXN de saldo por sesión adicional. Reproduce ${format(100 * fitted.r2, 0)}% de la variación del saldo. Para +${usageShift} sesiones anticipa ${signed(fitted.slope * usageShift)} mil MXN.`;
      } else {
        metrics.textContent = `Quien abre más la app mantiene más saldo. Si logramos que cada cliente la abra ${usageShift} veces más al mes, ¿cuánto subirá su saldo?`;
      }
    }
    root.querySelector('[data-action="fit"]').addEventListener("click", () => { stop(); showLine = true; draw(); });
    root.querySelector('[data-action="act"]').addEventListener("click", () => {
      stop(); showLine = true; progress = 0;
      const startTime = performance.now(), duration = reducedMotion() ? 0 : 1300;
      function move(time) {
        if (!visible(root)) { stop(); progress = 1; draw(); return; }
        const t = duration ? Math.min(1, (time - startTime) / duration) : 1;
        progress = 1 - (1 - t) ** 3; draw();
        frame = t < 1 ? requestAnimationFrame(move) : null;
      }
      frame = requestAnimationFrame(move);
    });
    groups.addEventListener("change", draw);
    root.querySelector('[data-action="reset"]').addEventListener("click", () => { stop(); showLine = false; progress = 0; groups.checked = false; draw(); });
    draw();
  }

  // ---------- 2 · Solo vemos uno de los dos mundos ----------
  function contrafactual(root) {
    const id = `demo-mundos-${++instance}`;
    const {svg, metrics} = base(root, {
      caption: "60 clientes simulados (no son datos de un banco). Cada tarjeta es un cliente: casilla izquierda, con la app anterior; casilla derecha, con la nueva.",
      controls: `<label for="${id}">¿Quién recibe la nueva app? <select id="${id}"><option value="ambos">Ver ambos mundos (imposible)</option><option value="eligen">Cada cliente decide</option><option value="sorteo">Experimento aleatorizado</option></select></label><button type="button" data-action="next">Asignar de nuevo</button><button type="button" data-action="play">Animar 30 asignaciones</button><button type="button" data-action="reset">Reiniciar</button>`,
      note: "pp = puntos porcentuales. Cuando los clientes deciden, adoptan más la app quienes se habrían quedado de todos modos. En el experimento aleatorizado, los tres tipos se reparten por igual en promedio.",
      label: "Sesenta clientes con sus dos resultados potenciales; al asignar la app solo queda visible uno",
      viewHeight: 334
    });
    const counts = [30, 12, 18], rows = 6, cellW = 100, cellH = 36, gap = 30, top = 62, tileW = 40, tileH = 24;
    const labels = ["Siempre se quedan en el banco", "Solo con la nueva app", "Siempre se van del banco"];
    const units = [];
    let left = 20;
    const blocks = counts.map((count, b) => {
      const cols = count / rows, block = {x: left, width: cols * cellW, label: labels[b], count};
      for (let i = 0; i < count; i++) {
        units.push({type: TYPES[b], d: false, cx: left + Math.floor(i / rows) * cellW + cellW / 2, cy: top + (i % rows) * cellH + cellH / 2});
      }
      left += cols * cellW + gap;
      return block;
    });
    const select = root.querySelector("select");
    const nextButton = root.querySelector('[data-action="next"]'), playButton = root.querySelector('[data-action="play"]');
    let random = rng(2026), diffs = [], current = null;

    function tile(tx, ty, state) {
      const attrs = {x: tx, y: ty, width: tileW, height: tileH, rx: 4};
      if (state === "stay") add(svg, "rect", {...attrs, fill: palette.teal});
      else if (state === "leave") {
        add(svg, "rect", {...attrs, fill: "white", stroke: palette.ink, "stroke-width": 1.5});
        line(svg, tx + 12, ty + 18, tx + 28, ty + 6, {stroke: palette.ink, "stroke-width": 1.5});
      } else {
        add(svg, "rect", {...attrs, fill: "#F7F8FA", stroke: palette.grey, "stroke-dasharray": "4 3"});
        text(svg, tx + 20, ty + 18, "?", {"text-anchor": "middle", "font-size": 16, fill: palette.muted});
      }
    }
    function draw() {
      svg.replaceChildren();
      const both = select.value === "ambos";
      blocks.forEach(block => {
        add(svg, "rect", {x: block.x, y: top - 6, width: block.width, height: rows * cellH + 10, rx: 8, fill: palette.soft});
        text(svg, block.x + block.width / 2, 22, block.label, {"text-anchor": "middle", "font-size": 17, "font-weight": 650});
        text(svg, block.x + block.width / 2, 44, `${block.count} clientes`, {"text-anchor": "middle", "font-size": 15, fill: palette.muted});
      });
      units.forEach(unit => {
        const ty = unit.cy - tileH / 2;
        add(svg, "rect", {x: unit.cx - tileW - 7, y: ty - 3, width: 2 * tileW + 14, height: tileH + 6, rx: 6, fill: "white", stroke: "#C5CED8"});
        tile(unit.cx - tileW - 3, ty, both || !unit.d ? (unit.type.y0 ? "stay" : "leave") : "unknown");
        tile(unit.cx + 3, ty, both || unit.d ? (unit.type.y1 ? "stay" : "leave") : "unknown");
      });
      const ly = top + rows * cellH + 20;
      tile(20, ly, "stay"); text(svg, 68, ly + 18, "Se queda", {"font-size": 17});
      tile(164, ly, "leave"); text(svg, 212, ly + 18, "Se va", {"font-size": 17});
      tile(278, ly, "unknown"); text(svg, 326, ly + 18, "No se observa", {"font-size": 17});
      text(svg, 1080, ly + 18, "Casilla izquierda: app anterior (Y₀) · Casilla derecha: app nueva (Y₁)", {"font-size": 17, "text-anchor": "end", fill: palette.muted});
      nextButton.disabled = both; playButton.disabled = both;
      if (both) {
        const stay0 = units.filter(u => u.type.y0).length, stay1 = units.filter(u => u.type.y1).length;
        metrics.textContent = `Casillas izquierdas (app anterior): se quedan ${stay0} de ${units.length} clientes (${pct(stay0 / units.length)}). Casillas derechas (app nueva): se quedan ${stay1} de ${units.length} (${pct(stay1 / units.length)}). Efecto promedio verdadero: ${pp((stay1 - stay0) / units.length)}.`;
      } else if (current) {
        metrics.textContent = `Con la nueva app se quedan ${current.s1} de ${current.n1} (${pct(current.p1)}); con la anterior, ${current.s0} de ${current.n0} (${pct(current.p0)}). Diferencia observada: ${pp(current.diff)} · Promedio de ${diffs.length} ${diffs.length === 1 ? "asignación" : "asignaciones"}: ${pp(mean(diffs))} · Efecto verdadero: ${pp(trueEffect)}`;
      }
    }
    function assign() {
      if (select.value === "ambos") return false;
      units.forEach(unit => { unit.d = treated(unit.type, select.value, random); });
      current = compare(units);
      if (current) diffs.push(current.diff);
      draw();
      return true;
    }
    function restart() { pause(); random = rng(2026); diffs = []; current = null; if (!assign()) draw(); }
    const pause = sequence(root, playButton, assign, () => 30, 260);
    nextButton.addEventListener("click", () => { pause(); assign(); });
    select.addEventListener("change", restart);
    root.querySelector('[data-action="reset"]').addEventListener("click", () => { select.value = "ambos"; restart(); });
    draw();
  }

  // ---------- 3 · De la nube a la CEF y a la recta ----------
  function cef(root) {
    const {svg, metrics} = base(root, {
      caption: "Simulación ilustrativa de 200 clientes; no son datos de un banco.",
      controls: `<button type="button" data-action="prev">Paso anterior</button><button type="button" data-action="next">Paso siguiente</button><button type="button" data-action="reset">Reiniciar</button><output data-value="step" aria-live="off"></output>`,
      note: "E[Y | X = x] se lee «el promedio de Y entre quienes tienen X = x». La CEF describe a toda la población; la recta de regresión es su mejor aproximación lineal.",
      label: "Nube de clientes, promedios por grupo de uso, función de esperanza condicional y recta de regresión"
    });
    const data = cefData(rng(7)), fitted = fitLine(data.map(d => [d.x, d.y]));
    const means = cefLevels.map(level => ({x: level, y: mean(data.filter(d => d.x === level).map(d => d.y))}));
    const focus = 10, focusMean = means.find(m => m.x === focus).y, last = 4;
    const bottom = 282, x = value => 80 + value / 32 * 960, y = value => bottom - value / 32 * 254;
    const messages = [
      "Cada punto es un cliente simulado: cuántas veces abre la app al mes y qué saldo mantiene en el banco.",
      `Entre quienes abren la app ${focus} veces al mes los saldos varían, pero su promedio es ${format(focusMean, 1)} mil MXN. Ese número es E[Y | X = ${focus}].`,
      "Repetimos el cálculo para cada valor de X: un promedio por grupo de clientes.",
      "Al unir los promedios aparece la función de esperanza condicional (CEF). Aquí sube rápido al principio y después se aplana.",
      `La regresión traza la recta que mejor aproxima la CEF: ${signed(fitted.slope, 2)} mil MXN por sesión adicional. Resume la tendencia en un número, pero no reproduce la curvatura.`
    ];
    let step = 0;
    function draw() {
      svg.replaceChildren();
      [0, 10, 20, 30].forEach(value => {
        line(svg, 80, y(value), 1040, y(value), {stroke: "#DDE3E9"});
        text(svg, 70, y(value) + 6, value, {"text-anchor": "end"});
      });
      text(svg, 80, 16, "Saldo promedio en el banco (miles de MXN)");
      data.forEach(d => {
        const active = step === 0 || (step === 1 && d.x === focus);
        add(svg, "circle", {cx: x(d.x + d.jitter), cy: y(d.y), r: 5, fill: active ? palette.teal : palette.grey, opacity: active ? .7 : .38});
      });
      if (step === 1) {
        line(svg, x(focus - 1.8), y(focusMean), x(focus + 1.8), y(focusMean), {stroke: palette.amber, "stroke-width": 5});
        text(svg, x(focus + 2.2), y(focusMean) + 6, `Promedio: ${format(focusMean, 1)}`, {fill: palette.amber, "font-weight": 650});
      }
      if (step >= 4) line(svg, x(0), y(fitted.intercept), x(32), y(fitted.intercept + fitted.slope * 32), {stroke: palette.ink, "stroke-width": 3, "stroke-dasharray": "10 6"});
      if (step >= 3) add(svg, "polyline", {points: means.map(m => `${x(m.x)},${y(m.y)}`).join(" "), fill: "none", stroke: palette.amber, "stroke-width": 3.5});
      if (step >= 2) means.forEach(m => add(svg, "circle", {cx: x(m.x), cy: y(m.y), r: 7, fill: palette.amber, stroke: "white", "stroke-width": 2}));
      if (step >= 2) {
        add(svg, "circle", {cx: 108, cy: 44, r: 7, fill: palette.amber, stroke: "white", "stroke-width": 2});
        text(svg, 126, 50, "Promedio de cada grupo", {"font-size": 17});
      }
      if (step >= 3) { line(svg, 96, 70, 120, 70, {stroke: palette.amber, "stroke-width": 3.5}); text(svg, 126, 76, "CEF", {"font-size": 17}); }
      if (step >= 4) { line(svg, 96, 96, 120, 96, {stroke: palette.ink, "stroke-width": 3, "stroke-dasharray": "10 6"}); text(svg, 126, 102, "Recta de regresión", {"font-size": 17}); }
      xAxis(svg, x, [0, 10, 20, 30], 80, 1040, bottom, "Sesiones en la app por mes");
      metrics.textContent = messages[step];
      root.querySelector('[data-value="step"]').textContent = `Paso ${step + 1} de ${last + 1}`;
      root.querySelector('[data-action="prev"]').disabled = step === 0;
      root.querySelector('[data-action="next"]').disabled = step === last;
    }
    root.querySelector('[data-action="prev"]').addEventListener("click", () => { step = Math.max(0, step - 1); draw(); });
    root.querySelector('[data-action="next"]').addEventListener("click", () => { step = Math.min(last, step + 1); draw(); });
    root.querySelector('[data-action="reset"]').addEventListener("click", () => { step = 0; draw(); });
    draw();
  }

  // ---------- 4 · Más datos no arreglan la identificación ----------
  function identificacion(root) {
    const id = `demo-diseno-${++instance}`;
    const sizes = [100, 300, 1000, 3000, 10000, 30000, 100000], maxRows = 7;
    const {svg, metrics} = base(root, {
      caption: "La misma población simulada de la animación anterior, ahora con muestras de distinto tamaño.",
      controls: `<label for="${id}">¿Quién recibe la nueva app? <select id="${id}"><option value="eligen">Cada cliente decide</option><option value="sorteo">Experimento aleatorizado</option></select></label><label>Clientes en la muestra <input type="range" data-param="n" min="0" max="${sizes.length - 1}" step="1" value="0" aria-label="Tamaño de la muestra"><output data-value="n"></output></label><button type="button" data-action="next">Otra muestra</button><button type="button" data-action="play">Animar: aumentar la muestra</button><button type="button" data-action="reset">Reiniciar</button>`,
      note: "Cada barra es un intervalo de confianza de 95%: el rango de valores compatibles con esa muestra; lo estudiaremos en el repaso de inferencia. Se estrecha al crecer la muestra, pero su centro depende de cómo se asignó la app.",
      label: "Diferencias de retención estimadas con muestras cada vez mayores, comparadas con el efecto causal",
      viewHeight: 300
    });
    const select = root.querySelector("select"), slider = root.querySelector('[data-param="n"]');
    const lo = -20, hi = 100, x = value => 210 + (Math.min(hi, Math.max(lo, value)) - lo) / (hi - lo) * 850;
    const count = value => value.toLocaleString("es-MX");
    let random = rng(11), samples = [], index = 0;
    function draw() {
      svg.replaceChildren();
      const target = expected(select.value).diff, biased = Math.abs(target - trueEffect) > 1e-9, axisY = 242;
      line(svg, x(100 * trueEffect), 30, x(100 * trueEffect), axisY, {stroke: palette.amber, "stroke-width": 3});
      text(svg, x(100 * trueEffect), 20, biased ? `Efecto causal: ${pp(trueEffect)}` : `Efecto causal: ${pp(trueEffect)} · hacia aquí converge la comparación`, {"text-anchor": "middle", fill: palette.amber, "font-weight": 650, "font-size": 17});
      if (biased) {
        line(svg, x(100 * target), 30, x(100 * target), axisY, {stroke: palette.muted, "stroke-width": 2, "stroke-dasharray": "6 4"});
        text(svg, x(100 * target), 20, `La comparación converge a ${pp(target)}`, {"text-anchor": "middle", fill: palette.muted, "font-weight": 650, "font-size": 17});
      }
      samples.forEach((sample, i) => {
        const rowY = 52 + i * 27, latest = i === samples.length - 1;
        const covers = sample.lo <= trueEffect && trueEffect <= sample.hi, color = covers ? palette.teal : palette.miss;
        text(svg, 196, rowY + 6, `n = ${count(sample.n)}`, {"text-anchor": "end", "font-size": 17, "font-weight": latest ? 650 : 400, opacity: latest ? 1 : .7});
        line(svg, x(100 * sample.lo), rowY, x(100 * sample.hi), rowY, {stroke: color, "stroke-width": latest ? 4 : 2.5, opacity: latest ? 1 : .6});
        add(svg, "circle", {cx: x(100 * sample.diff), cy: rowY, r: latest ? 5.5 : 4, fill: color, opacity: latest ? 1 : .6});
      });
      xAxis(svg, x, [-20, 0, 20, 40, 60, 80, 100], 210, 1060, axisY, "Diferencia de retención: con la nueva app menos con la anterior (puntos porcentuales)", value => signed(value, 0).replace("+0", "0"));
      root.querySelector('[data-value="n"]').textContent = count(sizes[index]);
      const sample = samples.at(-1);
      if (sample) {
        const covers = sample.lo <= trueEffect && trueEffect <= sample.hi;
        metrics.textContent = `n = ${count(sample.n)} · Diferencia estimada: ${pp(sample.diff, 1)} · Intervalo de 95%: [${signed(100 * sample.lo)}, ${signed(100 * sample.hi)}] pp · ¿Contiene el efecto causal (${pp(trueEffect)})? ${covers ? "Sí" : "No"}`;
      }
    }
    function sampleNow() {
      const result = drawSample(sizes[index], select.value, random);
      if (!result) return;
      samples.push({n: sizes[index], ...result});
      if (samples.length > maxRows) samples.shift();
      draw();
    }
    function restart() { pause(); random = rng(11); samples = []; index = 0; slider.value = 0; sampleNow(); }
    const pause = sequence(root, root.querySelector('[data-action="play"]'), () => {
      if (index >= sizes.length - 1) return false;
      index += 1; slider.value = index; sampleNow(); return true;
    }, () => {
      if (index >= sizes.length - 1) { index = 0; slider.value = 0; samples = []; sampleNow(); }
      return sizes.length - 1 - index;
    }, 700);
    slider.addEventListener("input", () => { pause(); index = Number(slider.value); sampleNow(); });
    root.querySelector('[data-action="next"]').addEventListener("click", () => { pause(); sampleNow(); });
    select.addEventListener("change", restart);
    root.querySelector('[data-action="reset"]').addEventListener("click", () => { select.value = "eligen"; restart(); });
    sampleNow();
  }

  function initialize() {
    document.querySelectorAll(".concept-demo[data-demo]:not([data-demo-ready])").forEach(root => {
      ({prediccion, contrafactual, cef, identificacion})[root.dataset.demo]?.(root);
    });
    if (window.Reveal && !window.Reveal.__conceptAnimationsBound) {
      window.Reveal.on("slidechanged", () => controllers.forEach(item => { if (!visible(item.root)) item.pause(); }));
      window.Reveal.__conceptAnimationsBound = true;
    }
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) controllers.forEach(item => item.pause()); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialize, {once: true});
  else initialize();
  if (window.Reveal?.on) window.Reveal.on("ready", initialize);
})();
