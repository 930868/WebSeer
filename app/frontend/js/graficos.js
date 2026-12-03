/*graficos.js — Gráficos compartidos (línea y rosco) dibujados con Chart.js*/
/*Los usan: ficha pública, panel de la empresa, resumen y ficha de admin.*/
/*Las páginas siguen llamando a graficoLinea() y roscoTipos(), que devuelven HTML:*/
/*un contenedor con los datos y, dentro, un gráfico SVG sencillo de respaldo.*/
/*Cuando Chart.js está cargado, cada contenedor se cambia por un <canvas> de Chart.js.*/
/*Si Chart.js no se puede cargar (sin internet y sin copia local), se queda el SVG.*/

/*Dónde buscar Chart.js: primero la dependencia de npm que sirve el backend (server.js)*/
/*y, solo si fallase, el CDN*/
const CHARTJS_URLS = [
  '/js/vendor/chart.umd.js',
  'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.js',
];

/*Colores del rosco según el tipo de reporte (igual en todas las zonas: tienen significado)*/
const COLOR_TIPO = { 'No operativo': '#b81d33', 'Mal rendimiento': '#cc7a00', 'Otro problema': '#2f6db5' };
const COLORES = ['#b81d33', '#cc7a00', '#2f6db5', '#8a8082']; /*para tipos nuevos sin color fijo*/
const colorTipo = (nombre, i) => COLOR_TIPO[nombre] || COLORES[i % COLORES.length];

/*Lee una variable de color del tema actual (rojo, azul o negro según la zona)*/
function colorTema(variable, porDefecto) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return v || porDefecto;
}

/*agrupa la serie de 24 horas en 12 tramos de 2 horas*/
/*Devuelve [{ etiqueta: '00h', valor: n }, ...]*/
function tramosHorarios(serie) {
  return Array.from({ length: 12 }, (_, i) => ({
    etiqueta: `${String(i * 2).padStart(2, '0')}h`,
    valor: serie[i * 2] + serie[i * 2 + 1],
  }));
}

/*texto-resumen de una serie por tramos horarios (accesibilidad)*/
function resumenHorario(puntos) {
  const valores = puntos.map((p) => p.valor);
  const total = valores.reduce((a, b) => a + b, 0);
  if (!total) return 'todavía no hay reportes hoy';
  const pico = valores.indexOf(Math.max(...valores));
  const hh = (n) => String(n).padStart(2, '0');
  const madrugada = (valores[0] + valores[1] + valores[2]) / total <= 0.1;
  return `pico de ${valores[pico]} reportes entre las ${hh(pico * 2)}:00 y las ${hh(pico * 2 + 2)}:00` +
    (madrugada ? '; casi sin reportes de madrugada' : '');
}

/*SVG de respaldo del gráfico de línea (se ve si Chart.js no carga)*/
function svgLinea(puntos) {
  const W = 560, H = 230, mx = 36, my = 20; /*tamaño y márgenes*/
  const n = puntos.length;
  const max = Math.max(1, ...puntos.map((p) => p.valor));
  const x = (i) => mx + (n > 1 ? (i * (W - mx - 12)) / (n - 1) : 0); /*posición horizontal del punto i*/
  const y = (v) => H - 30 - (v * (H - 30 - my)) / max; /*posición vertical del valor v*/
  const rejilla = [0, 1, 2, 3].map((k) => {
    const yy = y((max * k) / 3);
    return `<line x1="${mx}" y1="${yy}" x2="${W - 12}" y2="${yy}" stroke="#f0d4d8"/>`;
  }).join('');
  const linea = puntos.map((p, i) => `${x(i)},${y(p.valor)}`).join(' ');
  const circulos = puntos.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.valor)}" r="3" fill="#fff" stroke="#b81d33" stroke-width="1.5"/>`).join('');
  const etiquetas = puntos.map((p, i) =>
    `<text x="${x(i)}" y="${H - 8}" font-size="10" text-anchor="middle" fill="#6e6062">${esc(p.etiqueta)}</text>`).join('');
  return `
    <svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de reportes">
      ${rejilla}
      <text x="${mx - 6}" y="${y(max) + 4}" font-size="10" text-anchor="end" fill="#6e6062">${max}</text>
      <text x="${mx - 6}" y="${y(0) + 4}" font-size="10" text-anchor="end" fill="#6e6062">0</text>
      <polyline points="${linea}" fill="none" stroke="#222" stroke-width="2"/>
      ${circulos}${etiquetas}
    </svg>`;
}

/*SVG de respaldo del rosco*/
function svgRosco(entradas, total) {
  const R = 50, C = 2 * Math.PI * R; /*radio y longitud de la circunferencia*/
  let acum = 0;
  const arcos = entradas.map((t, i) => {
    const largo = (t.cantidad / total) * C;
    const arco = `<circle cx="70" cy="70" r="${R}" fill="none" stroke="${colorTipo(t.nombre, i)}" stroke-width="20"
        stroke-dasharray="${largo} ${C - largo}" stroke-dashoffset="${-acum}" transform="rotate(-90 70 70)"/>`;
    acum += largo;
    return arco;
  }).join('');
  return `<svg class="rosco" viewBox="0 0 140 140" role="img" aria-label="Reparto de tipos de reporte, detallado en la lista adjunta">${arcos}</svg>`;
}

/*gráfico de línea*/
/*puntos: [{ etiqueta, valor }]  (el segundo parámetro, el resumen, ya no se usa: se acepta para no cambiar las páginas)*/
function graficoLinea(puntos) {
  const datos = esc(JSON.stringify({ etiquetas: puntos.map((p) => p.etiqueta), valores: puntos.map((p) => p.valor) }));
  return `<div class="chart-caja chart-linea" data-grafico="linea" data-datos="${datos}">${svgLinea(puntos)}</div>`;
}

/*rosco con el reparto por tipo de reporte*/
/*tipos: [{ nombre, cantidad }]*/
function roscoTipos(tipos) {
  const entradas = tipos.filter((t) => t.cantidad > 0).sort((a, b) => b.cantidad - a.cantidad);
  const total = entradas.reduce((a, t) => a + t.cantidad, 0);
  if (!total) return '<p class="ayuda">Todavía no hay reportes que repartir.</p>';

  const datos = esc(JSON.stringify({
    etiquetas: entradas.map((t) => t.nombre),
    valores: entradas.map((t) => t.cantidad),
    colores: entradas.map((t, i) => colorTipo(t.nombre, i)),
  }));
  /*La leyenda con porcentajes se queda en HTML: se lee bien y sirve al lector de pantalla*/
  const leyenda = entradas.map((t, i) => `
    <li><span class="cuadro" style="background:${colorTipo(t.nombre, i)}"></span>
      ${esc(t.nombre)} — ${Math.round((t.cantidad / total) * 100)} %</li>`).join('');
  return `
    <div class="fila">
      <div class="chart-caja chart-rosco" data-grafico="rosco" data-datos="${datos}">${svgRosco(entradas, total)}</div>
      <ul class="leyenda">${leyenda}</ul>
    </div>`;
}

/*Configuración de Chart.js para cada tipo de gráfico*/
function configChart(tipo, d) {
  const fuente = { family: getComputedStyle(document.body).fontFamily };
  if (tipo === 'linea') {
    const principal = colorTema('--rojo', '#b81d33');
    return {
      type: 'line',
      data: {
        labels: d.etiquetas,
        datasets: [{
          label: 'Reportes',
          data: d.valores,
          borderColor: principal,
          backgroundColor: principal + '22', /*mismo color, casi transparente, para el relleno*/
          fill: true,
          tension: 0.3,
          pointRadius: 3,
          pointBackgroundColor: '#fff',
          pointBorderColor: principal,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (c) => `${c.parsed.y} reporte${c.parsed.y === 1 ? '' : 's'}` } },
        },
        scales: {
          y: { beginAtZero: true, ticks: { precision: 0, font: fuente }, grid: { color: colorTema('--rojo-borde', '#f0d4d8') } },
          x: { ticks: { font: fuente }, grid: { display: false } },
        },
      },
    };
  }
  /*rosco*/
  return {
    type: 'doughnut',
    data: {
      labels: d.etiquetas,
      datasets: [{ data: d.valores, backgroundColor: d.colores, borderColor: '#fff', borderWidth: 2 }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '60%',
      plugins: {
        legend: { display: false }, /*ya hay leyenda en HTML al lado*/
        tooltip: {
          callbacks: {
            label: (c) => {
              const total = c.dataset.data.reduce((a, b) => a + b, 0);
              return `${c.label}: ${c.parsed} (${Math.round((c.parsed / total) * 100)} %)`;
            },
          },
        },
      },
    },
  };
}

/*Cambia el SVG de respaldo de un contenedor por un gráfico de Chart.js*/
function crearChart(caja) {
  if (caja.dataset.listo) return;
  caja.dataset.listo = '1';
  try {
    const d = JSON.parse(caja.dataset.datos);
    const canvas = document.createElement('canvas');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', caja.dataset.grafico === 'linea'
      ? 'Gráfico de reportes'
      : 'Reparto de tipos de reporte, detallado en la lista adjunta');
    /*Chart.js necesita un contenedor con tamaño fijo (con maintainAspectRatio: false)*/
    caja.style.position = 'relative';
    if (caja.dataset.grafico === 'linea') caja.style.height = '240px';
    else { caja.style.width = '160px'; caja.style.height = '160px'; caja.style.flexShrink = '0'; }
    caja.replaceChildren(canvas);
    new Chart(canvas, configChart(caja.dataset.grafico, d));
  } catch (e) {
    console.error('No se ha podido dibujar el gráfico con Chart.js', e); /*se queda vacío solo este gráfico*/
  }
}

/*Dibuja con Chart.js todos los gráficos que haya en la página y todavía no lo estén*/
function pintarGraficos() {
  if (typeof Chart === 'undefined') return;
  document.querySelectorAll('[data-grafico]:not([data-listo])').forEach(crearChart);
}

/*Carga Chart.js probando las direcciones en orden; si ninguna funciona, se quedan los SVG*/
(function cargarChartJs(i = 0) {
  if (typeof Chart !== 'undefined') { pintarGraficos(); return; }
  if (i >= CHARTJS_URLS.length) return;
  const s = document.createElement('script');
  s.src = CHARTJS_URLS[i];
  s.onload = pintarGraficos;
  s.onerror = () => { s.remove(); cargarChartJs(i + 1); };
  document.head.appendChild(s);
}());

/*Las páginas pintan los gráficos más tarde (al recibir los datos de la API):*/
/*se vigila la página para dibujarlos en cuanto aparezcan*/
new MutationObserver(pintarGraficos).observe(document.body, { childList: true, subtree: true });
