/*graficos.js — Gráficos SVG compartidos (línea y rosco)*/
/*Los usan: ficha pública, panel de la empresa, resumen y ficha de admin.*/

/*Colores del rosco: rojo, ámbar, azul y gris*/
const COLORES = ['#b81d33', '#cc7a00', '#2f6db5', '#8a8082'];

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

/*gráfico de línea*/
/*puntos: [{ etiqueta, valor }]   resumen: frase que se muestra debajo y lee el lector de pantalla*/
function graficoLinea(puntos, resumen) {
  const W = 560, H = 230, mx = 36, my = 20; /*tamaño y márgenes*/
  const n = puntos.length;
  const max = Math.max(1, ...puntos.map((p) => p.valor));
  const x = (i) => mx + (i * (W - mx - 12)) / (n - 1); /*posición horizontal del punto i*/
  const y = (v) => H - 30 - (v * (H - 30 - my)) / max; /*posición vertical del valor v*/
  /*Líneas horizontales de referencia (rosa claro)*/
  const rejilla = [0, 1, 2, 3].map((k) => {
    const yy = y((max * k) / 3);
    return `<line x1="${mx}" y1="${yy}" x2="${W - 12}" y2="${yy}" stroke="#f0d4d8"/>`;
  }).join('');
  /*Línea negra que une los puntos y un círculo por cada punto*/
  const linea = puntos.map((p, i) => `${x(i)},${y(p.valor)}`).join(' ');
  const circulos = puntos.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.valor)}" r="3" fill="#fff" stroke="#b81d33" stroke-width="1.5"/>`).join('');
  const etiquetas = puntos.map((p, i) =>
    `<text x="${x(i)}" y="${H - 8}" font-size="10" text-anchor="middle" fill="#6e6062">${esc(p.etiqueta)}</text>`).join('');

  return `
    <svg class="grafico" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de líneas: ${esc(resumen)}.">
      ${rejilla}
      <text x="${mx - 6}" y="${y(max) + 4}" font-size="10" text-anchor="end" fill="#6e6062">${max}</text>
      <text x="${mx - 6}" y="${y(0) + 4}" font-size="10" text-anchor="end" fill="#6e6062">0</text>
      <polyline points="${linea}" fill="none" stroke="#222" stroke-width="2"/>
      ${circulos}${etiquetas}
    </svg>
    <p class="ayuda" style="margin:.6rem 0 0">Resumen en texto: ${esc(resumen)}.</p>`;
}

/*rosco con el reparto por tipo de reporte*/
/*tipos: [{ nombre, cantidad }]*/
function roscoTipos(tipos) {
  const entradas = tipos.filter((t) => t.cantidad > 0).sort((a, b) => b.cantidad - a.cantidad);
  const total = entradas.reduce((a, t) => a + t.cantidad, 0);
  if (!total) return '<p class="ayuda">Todavía no hay reportes que repartir.</p>';

  const R = 50, C = 2 * Math.PI * R; /*radio y longitud de la circunferencia*/
  let acum = 0;
  /*Cada tipo es un arco: stroke-dasharray = largo visible, dashoffset = dónde empieza*/
  const arcos = entradas.map((t, i) => {
    const largo = (t.cantidad / total) * C;
    const arco = `<circle cx="70" cy="70" r="${R}" fill="none" stroke="${COLORES[i % COLORES.length]}" stroke-width="20"
        stroke-dasharray="${largo} ${C - largo}" stroke-dashoffset="${-acum}" transform="rotate(-90 70 70)"/>`;
    acum += largo;
    return arco;
  }).join('');
  const leyenda = entradas.map((t, i) => `
    <li><span class="cuadro" style="background:${COLORES[i % COLORES.length]}"></span>
      ${esc(t.nombre)} — ${Math.round((t.cantidad / total) * 100)} %</li>`).join('');
  return `
    <div class="fila">
      <svg class="rosco" viewBox="0 0 140 140" role="img" aria-label="Reparto de tipos de reporte, detallado en la lista adjunta">${arcos}</svg>
      <ul class="leyenda">${leyenda}</ul>
    </div>`;
}
