/*servicio.js — Ficha pública de un servicio: cifras, gráficos y estado actual*/
/*(los gráficos SVG vienen de graficos.js, compartido con empresa y administración)*/

const $ficha = document.getElementById('ficha');
const MIN_MUESTRA = 10; /*reportes mínimos para mostrar gráficos*/
/*Clase de color del cuadro "Estado actual" según el estado del servicio*/
const CLASE_ESTADO = { operativo: 'ok', rendimiento_bajo: 'warn', no_operativo: 'bad' };

/*textos de las tarjetas de cifras*/
/*Comparación con el día anterior ("Un 180 % más que ayer")*/
function comparaAyer(hoy, ayer) {
  if (ayer == null) return ''; /*el backend no da el dato: no se muestra*/
  if (ayer === 0) return hoy > 0 ? '<p class="detalle mal">Ayer no hubo reportes</p>' : '';
  const pct = Math.round(((hoy - ayer) / ayer) * 100);
  if (pct > 0) return `<p class="detalle mal">Un ${pct} % más que ayer</p>`;
  if (pct < 0) return `<p class="detalle bien">Un ${Math.abs(pct)} % menos que ayer</p>`;
  return '<p class="detalle">Igual que ayer</p>';
}

/*Frase que acompaña a la valoración automática*/
function frase(valor) {
  if (valor < 2) return 'Mala: la mayoría de usuarios indica que el servicio no está operativo.';
  if (valor < 3) return 'Floja: se están notificando bastantes problemas.';
  if (valor < 4) return 'Aceptable: se notifican algunos problemas.';
  if (valor < 4.5) return 'Buena: el servicio funciona con normalidad.';
  return 'Muy buena: apenas hay reportes.';
}

/*botones de la cabecera de la ficha*/
/*"Reportar incidencia" solo para usuarios con sesión; el reporte ya sabe de qué servicio es*/
function botones(s) {
  const ses = sesionActual();
  let reportar = '';
  if (ses && ses.rol === 'comun') reportar = `<a class="btn peq" href="/reportar.html?id=${encodeURIComponent(s.id)}">Reportar incidencia</a>`;
  else if (!ses) reportar = '<a class="btn peq" href="/login.html">Inicia sesión para reportar</a>';
  return `<a class="btn blanco peq" href="/index.html">Volver al listado</a>${reportar}`;
}

/*carga el servicio y pinta toda la ficha*/
async function cargar() {
  try {
    const s = await api.obtenerServicio(param('id'));
    document.title = `${s.nombre} - WebSeer`;
    ponerPantalla(`Servicio: ${s.nombre}`);
    const estadoTxt = (ESTADOS[s.estado] || ESTADOS.operativo)[1];
    const puntos = tramosHorarios(s.serie);

    /*Los gráficos solo se muestran si hay suficientes reportes para ser representativos*/
    const graficos = s.totalReportes >= MIN_MUESTRA
      ? `<div class="graficos">
           <section class="tarjeta"><h2>Reportes a lo largo del día</h2>${graficoLinea(puntos, resumenHorario(puntos))}</section>
           <section class="tarjeta"><h2>Tipos de reporte</h2>${roscoTipos(s.tipos)}</section>
         </div>`
      : '<p class="aviso">Todavía no hay suficientes reportes para mostrar métricas representativas.</p>';

    $ficha.innerHTML = `
      <nav class="migas" aria-label="Migas de pan">
        <a href="/index.html">Inicio</a> / <a href="/index.html">Servicios</a> / <span aria-current="page">${esc(s.nombre)}</span>
      </nav>

      <div class="ficha-cab">
        <div class="titulo">
          <h1>${esc(s.nombre)}</h1><span class="dominio">${esc(s.dominio)}</span>${badge(s.estado)}
        </div>
        <div class="botones">${botones(s)}</div>
      </div>

      <div class="stats">
        <article class="stat">
          <p class="etiqueta">Reportes en las últimas 24 h</p>
          <p class="grande">${esc(s.reportes24h)}</p>
          ${comparaAyer(s.reportes24h, s.reportesAyer)}
        </article>
        <article class="stat">
          <p class="etiqueta">Valoración automática de WebSeer</p>
          <p class="valoracion">${estrellasSolo(s.estrellas)} <strong>${s.estrellas.toFixed(1).replace('.', ',')} / 5</strong></p>
          <p class="detalle">${frase(s.estrellas)}</p>
        </article>
        <article class="stat">
          <p class="etiqueta">Último reporte</p>
          <p class="grande" style="font-size:2rem">${s.ultimoReporte ? esc(tiempoRelativo(s.ultimoReporte.fecha)) : 'Sin reportes'}</p>
          ${s.ultimoReporte ? `<p class="detalle">Tipo: ${esc(s.ultimoReporte.tipo)}</p>` : ''}
        </article>
      </div>

      ${graficos}

      <section class="estado-actual ${CLASE_ESTADO[s.estado] || 'ok'}">
        <h2>Estado actual: ${estadoTxt}</h2>
        <p>${esc(s.descripcion)} WebSeer actualiza esta información automáticamente a partir de los reportes recibidos.</p>
      </section>`;
  } catch (e) {
    $ficha.innerHTML = `<p class="error" role="alert">${esc(e.message)}</p>
      <p><a href="/index.html">← Volver al listado</a></p>`;
  }
}
cargar();
