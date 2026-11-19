/*resumen.js — Panel de administración: cifras globales, reportes por día,*/
/*ranking de servicios y últimas solicitudes*/

const $cifras = document.getElementById('cifras');
const $graficos = document.getElementById('graficos');
const $recientes = document.getElementById('recientes');

/*Estados de una solicitud: [icono, texto, clase de color]*/
const ESTADO_SOL = {
  pendiente: ['', 'Pendiente', 'warn'],
  aprobada: ['', 'Aprobada', 'ok'],
  rechazada: ['', 'Rechazada', 'bad'],
  baja: ['', 'Dada de baja', 'warn'],
};

/*HTML de una tarjeta de cifra (etiqueta, número grande y frase pequeña)*/
const cifra = (etiqueta, valor, detalle) => `
  <article class="stat">
    <p class="etiqueta">${esc(etiqueta)}</p>
    <p class="grande">${esc(miles(valor))}</p>
    <p class="sub-stat">${esc(detalle)}</p>
  </article>`;

/*"+8 % respecto al mes anterior" (vacío si el backend no da la variación)*/
function variacion(pct) {
  if (pct == null) return '';
  return `${pct >= 0 ? '+' : '−'}${Math.abs(pct)} % respecto al mes anterior`;
}

/*gráfico de línea de los últimos 14 días y ranking de servicios*/
function bloqueGraficos(r) {
  /*Un punto por día, etiquetado con el día del mes*/
  const puntos = r.porDia.map((p) => ({ etiqueta: String(Number(p.fecha.slice(8, 10))), valor: p.total }));
  const maximo = r.porDia.reduce((m, p) => (p.total > m.total ? p : m), r.porDia[0] || { total: 0, fecha: '' });
  const dia = maximo.fecha
    ? new Date(`${maximo.fecha}T12:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })
    : '';
  const resumen = maximo.fecha ? `máximo de ${maximo.total} reportes el día ${dia}` : 'todavía no hay datos';

  /*Ranking: los 4 servicios con más reportes en las últimas 24 h*/
  const ranking = r.top.slice(0, 4).map((s, i) => `
    <li><a href="/admin/servicio.html?id=${encodeURIComponent(s.id)}">${i + 1}. ${esc(s.nombre)}</a><span>${esc(s.reportes24h)} reportes</span></li>`).join('');

  return `
    <section class="tarjeta">
      <h2>Reportes recibidos por día (últimos 14 días)</h2>
      ${puntos.length ? graficoLinea(puntos, resumen) : '<p class="ayuda">Todavía no hay datos.</p>'}
    </section>
    <section class="tarjeta">
      <h2>Servicios con más incidencias hoy</h2>
      <ol class="ranking" style="list-style:none">${ranking || '<li>Sin datos.</li>'}</ol>
    </section>`;
}

/*fila de la tabla de solicitudes recientes*/
function filaReciente(s) {
  const [, texto, clase] = ESTADO_SOL[s.estado] || ESTADO_SOL.pendiente;
  return `
    <tr>
      <td>${esc(s.empresa)}</td>
      <td>${esc(s.dominio)}</td>
      <td>${esc(fechaCorta(s.fecha))}</td>
      <td><span class="badge ${clase}">${texto}</span></td>
      <td><a class="btn blanco peq" href="/admin/solicitudes.html" aria-label="Revisar solicitud de ${esc(s.empresa)}">Revisar</a></td>
    </tr>`;
}

/*pide el resumen a la API y pinta todo*/
async function cargar() {
  try {
    const r = await api.resumenAdmin();
    $cifras.innerHTML =
      cifra('Visitas a WebSeer', r.visitas, variacion(r.visitasVar)) +
      cifra('Reportes realizados', r.reportes, variacion(r.reportesVar)) +
      cifra('Solicitudes pendientes', r.pendientes, r.pendientes ? 'Requieren revisión' : 'Todo al día') +
      cifra('Empresas asociadas', r.empresas, r.empresasNuevas == null ? '' : `${r.empresasNuevas} ${r.empresasNuevas === 1 ? 'nueva' : 'nuevas'} este mes`);

    $graficos.innerHTML = bloqueGraficos(r);
    $recientes.innerHTML = r.recientes.length
      ? r.recientes.map(filaReciente).join('')
      : '<tr><td colspan="5">No hay solicitudes.</td></tr>';
  } catch (e) {
    $cifras.innerHTML = `<p class="error" role="alert">${esc(e.message)}</p>`;
  }
}
cargar();
