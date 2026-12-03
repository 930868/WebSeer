/*empresa-servicio.js — "Mi panel": resumen de un servicio de la empresa*/
/*(se llega desde la tabla "Mis servicios" de /empresa)*/

const $panel = document.getElementById('panel');
const idServicio = param('id');

/*textos de las tarjetas de cifras*/
/*Comparación con ayer a esta hora ("+6 que ayer a esta hora")*/
function comparaHora(hoy, ayer) {
  if (ayer == null) return '';
  const dif = hoy - ayer;
  return `<p class="sub-stat">${dif >= 0 ? '+' : '−'}${Math.abs(dif)} que ayer a esta hora</p>`;
}

/*Frase que acompaña a la valoración, según el estado*/
const FRASE_ESTADO = {
  operativo: 'Funciona con normalidad en las últimas horas.',
  rendimiento_bajo: 'Rendimiento bajo en las últimas horas.',
  no_operativo: 'Servicio no operativo en las últimas horas.',
};

/*filas de la tabla "Últimos reportes recibidos"*/
const filaReporte = (r) => `
  <tr>
    <td>${esc(horaCorta(r.fecha))}</td>
    <td>${esc(r.tipo)}</td>
    <td>${etiquetaGravedad(r.gravedad)}</td>
    <td>${esc(r.aviso)}</td>
  </tr>`;

/*carga el detalle del servicio y pinta el panel*/
async function cargar() {
  try {
    const d = await api.detalleMiServicio(idServicio);
    const s = d.servicio;
    document.title = `Panel de ${s.nombre} - WebSeer`;
    ponerPantalla(`Panel de ${s.nombre}`);
    const puntos = tramosHorarios(s.serie);

    /*Caja del último aviso (o explicación de por qué no hay)*/
    const desactivadas = d.perfil && !d.perfil.avisosCriticos;
    let cajaAviso;
    if (d.ultimoAviso) {
      cajaAviso = `<div class="caja-aviso" role="status"><strong>⚠ Aviso:</strong> ${esc(s.nombre)} recibió
        ${esc(d.ultimoAviso.numReportes)} reportes en menos de una hora (${esc(fechaHora(d.ultimoAviso.fecha))}).
        Aviso registrado para ${esc(d.ultimoAviso.email)}.
        ${desactivadas ? '<br>Ahora las notificaciones de este servicio están desactivadas: no se registrarán avisos nuevos.' : ''}</div>`;
    } else if (desactivadas) {
      cajaAviso = '<div class="caja-aviso neutra">Las notificaciones de este servicio están desactivadas. Puedes activarlas en «Mi empresa» → «Gestionar servicios».</div>';
    } else {
      cajaAviso = `<div class="caja-aviso neutra">Todavía no hay avisos. Se registra uno cuando el servicio recibe ${esc(d.umbral)} reportes o más en menos de una hora.</div>`;
    }

    $panel.innerHTML = `
      ${subnavEmpresa(s.id)}

      <div class="cab-pagina">
        <div>
          <h1>Hola, ${esc(s.nombre)}</h1>
          <p class="ayuda" style="margin:0">Resumen de tu servicio ${esc(s.dominio)} con los reportes de los usuarios.</p>
        </div>
        ${badge(s.estado)}
      </div>

      <div class="stats">
        <article class="stat">
          <p class="etiqueta">Reportes hoy</p>
          <p class="grande">${esc(s.reportes24h)}</p>
          ${comparaHora(s.reportes24h, d.reportesAyerHora)}
        </article>
        <article class="stat">
          <p class="etiqueta">Reportes en la última hora</p>
          <p class="grande">${esc(d.criticosHora)}</p>
          <p class="sub-stat">Se avisa a partir de ${esc(d.umbral)} por hora</p>
        </article>
        <article class="stat">
          <p class="etiqueta">Avisos hoy</p>
          <p class="grande">${esc(d.avisosHoy)}</p>
          <p class="sub-stat">Último: ${d.ultimoAviso ? esc(horaCorta(d.ultimoAviso.fecha)) + ' h' : '—'}</p>
        </article>
        <article class="stat">
          <p class="etiqueta">Valoración de WebSeer</p>
          <p class="valoracion">${estrellasSolo(s.estrellas)} <strong>${s.estrellas.toFixed(1).replace('.', ',')} / 5</strong></p>
          <p class="sub-stat">${FRASE_ESTADO[s.estado] || ''}</p>
        </article>
      </div>

      <div class="graficos">
        <section class="tarjeta"><h2>Reportes de tu servicio a lo largo del día</h2>${graficoLinea(puntos, resumenHorario(puntos))}</section>
        <section class="tarjeta"><h2>Causas reportadas</h2>${roscoTipos(s.tipos)}</section>
      </div>

      <section class="separado">
        <div class="tabla-wrap">
          <table>
            <caption>Últimos reportes recibidos</caption>
            <thead><tr><th scope="col">Hora</th><th scope="col">Tipo de incidencia</th><th scope="col">Gravedad</th><th scope="col">Estado del aviso</th></tr></thead>
            <tbody>${d.ultimosReportes.length ? d.ultimosReportes.map(filaReporte).join('') : '<tr><td colspan="4">Todavía no hay reportes.</td></tr>'}</tbody>
          </table>
        </div>
      </section>

      ${cajaAviso}`;
  } catch (e) {
    $panel.innerHTML = `<p class="error" role="alert">${esc(e.message)}</p><p><a href="/empresa">← Volver a mi empresa</a></p>`;
  }
}
cargar();
