/*admin-servicio.js — Admin: ficha completa de un servicio (solo lectura)*/
/*datos del servicio · empresa asociada y su representante · perfil y avisos ·*/
/*cifras, gráficos y últimos reportes · botón para eliminarlo*/

const $ficha = document.getElementById('ficha');
const $msg = document.getElementById('msg');
const idServicio = param('id');

/*Texto "Activados / Desactivados" de las preferencias de avisos*/
const onOff = (v) => (v ? 'Activados' : 'Desactivados');

/*Clase del cuadro de último aviso / frase de la valoración según el estado*/
const FRASE_ESTADO = {
  operativo: 'Funciona con normalidad en las últimas horas.',
  rendimiento_bajo: 'Rendimiento bajo en las últimas horas.',
  no_operativo: 'Servicio no operativo en las últimas horas.',
};

/*tarjeta "Datos del servicio"*/
function tarjetaServicio(s) {
  return `
    <section class="tarjeta">
      <h2>Datos del servicio</h2>
      <dl class="dl-ficha">
        <dt>Identificador</dt><dd>${esc(s.id)}</dd>
        <dt>Nombre</dt><dd>${esc(s.nombre)}</dd>
        <dt>Dominio</dt><dd>${esc(s.dominio)}</dd>
        <dt>Fecha de alta</dt><dd>${esc(fechaCorta(s.creado))}</dd>
        <dt>Estado</dt><dd>${badge(s.estado)}</dd>
        <dt>Valoración</dt><dd>${estrellasSolo(s.estrellas)} ${s.estrellas.toFixed(1).replace('.', ',')} / 5</dd>
        <dt>Reportes totales</dt><dd>${esc(s.totalReportes)}</dd>
      </dl>
    </section>`;
}

/*tarjeta "Empresa asociada" (con su representante)*/
function tarjetaEmpresa(e) {
  if (!e) {
    return `<section class="tarjeta"><h2>Empresa asociada</h2>
      <p class="ayuda" style="margin:0">Este servicio no tiene ninguna empresa asociada.</p></section>`;
  }
  return `
    <section class="tarjeta">
      <h2>Empresa asociada</h2>
      <dl class="dl-ficha">
        <dt>Empresa</dt><dd>${esc(e.nombre)}</dd>
        <dt>Representante</dt><dd>${esc(e.representante)}</dd>
        <dt>Fecha de registro</dt><dd>${esc(fechaCorta(e.fechaRegistro))}</dd>
        <dt>Teléfono</dt><dd>${esc(e.telefono)}</dd>
        <dt>Correo de contacto</dt><dd>${esc(e.email)}</dd>
      </dl>
    </section>`;
}

/*tarjeta "Perfil y avisos" (lo que configuró la empresa para este servicio)*/
function tarjetaPerfil(p) {
  if (!p) {
    return `<section class="tarjeta separado"><h2>Perfil y avisos</h2>
      <p class="ayuda" style="margin:0">El servicio no tiene perfil: no hay empresa que lo gestione.</p></section>`;
  }
  return `
    <section class="tarjeta separado">
      <h2>Perfil y avisos</h2>
      <dl class="dl-ficha">
        <dt>Persona de contacto</dt><dd>${esc(p.personaContacto || '—')}</dd>
        <dt>Correo de avisos</dt><dd>${esc(p.emailAvisos || '—')}</dd>
        <dt>Teléfono</dt><dd>${esc(p.telefono || '—')}</dd>
        <dt>Avisos por reportes críticos</dt><dd>${onOff(p.avisosCriticos)}</dd>
        <dt>Resumen semanal</dt><dd>${onOff(p.resumenSemanal)}</dd>
      </dl>
    </section>`;
}

/*fila de la tabla de últimos reportes*/
const filaReporte = (r) => `
  <tr><td>${esc(horaCorta(r.fecha))}</td><td>${esc(r.tipo)}</td><td>${etiquetaGravedad(r.gravedad)}</td><td>${esc(r.aviso)}</td></tr>`;

/*carga el detalle y pinta toda la ficha*/
async function cargar() {
  try {
    const d = await api.detalleServicioAdmin(idServicio);
    const s = d.servicio;
    document.title = `${s.nombre} - Administración WebSeer`;
    ponerPantalla(`Ficha de ${s.nombre}`);
    const puntos = tramosHorarios(s.serie);

    $ficha.innerHTML = `
      <p><a href="/admin/servicios.html">← Servicios registrados</a></p>

      <div class="ficha-cab">
        <div class="titulo">
          <h1>${esc(s.nombre)}</h1><span class="dominio">${esc(s.dominio)}</span>${badge(s.estado)}
        </div>
        <div class="botones">
          <a class="btn blanco peq" href="/servicio.html?id=${encodeURIComponent(s.id)}">Ver ficha pública</a>
          <button type="button" class="btn sec peq peligro-sec" id="eliminar">Eliminar servicio</button>
        </div>
      </div>

      <div class="stats">
        <article class="stat"><p class="etiqueta">Reportes en las últimas 24 h</p><p class="grande">${esc(s.reportes24h)}</p></article>
        <article class="stat"><p class="etiqueta">Reportes críticos (última hora)</p><p class="grande">${esc(d.criticosHora)}</p><p class="sub-stat">Umbral de aviso: ${esc(d.umbral)} por hora</p></article>
        <article class="stat"><p class="etiqueta">Avisos por correo enviados hoy</p><p class="grande">${esc(d.avisosHoy)}</p><p class="sub-stat">Último: ${d.ultimoAviso ? esc(horaCorta(d.ultimoAviso.fecha)) + ' h' : '—'}</p></article>
        <article class="stat"><p class="etiqueta">Valoración de WebSeer</p>
          <p class="valoracion">${estrellasSolo(s.estrellas)} <strong>${s.estrellas.toFixed(1).replace('.', ',')} / 5</strong></p>
          <p class="sub-stat">${FRASE_ESTADO[s.estado] || ''}</p></article>
      </div>

      <div class="graficos">
        <section class="tarjeta"><h2>Reportes a lo largo del día</h2>${graficoLinea(puntos, resumenHorario(puntos))}</section>
        <section class="tarjeta"><h2>Causas reportadas</h2>${roscoTipos(s.tipos)}</section>
      </div>

      <div class="about">${tarjetaServicio(s)}${tarjetaEmpresa(d.empresa)}</div>
      ${tarjetaPerfil(d.perfil)}

      <section class="separado">
        <div class="tabla-wrap">
          <table>
            <caption>Últimos reportes recibidos</caption>
            <thead><tr><th scope="col">Hora</th><th scope="col">Tipo de incidencia</th><th scope="col">Gravedad</th><th scope="col">Estado del aviso</th></tr></thead>
            <tbody>${d.ultimosReportes.length ? d.ultimosReportes.map(filaReporte).join('') : '<tr><td colspan="4">Todavía no hay reportes.</td></tr>'}</tbody>
          </table>
        </div>
      </section>`;

    /*Botón eliminar: pop-up de confirmación y vuelta a la lista*/
    document.getElementById('eliminar').addEventListener('click', async () => {
      $msg.hidden = true;
      const r = await dialogo({
        titulo: `¿Seguro que quieres eliminar «${s.nombre}»?`,
        texto: 'Se borrarán también sus reportes y sus solicitudes de asociación. Esta acción no se puede deshacer.',
        textoOk: 'Eliminar servicio',
        peligro: true,
      });
      if (!r) return;
      try {
        await api.eliminarServicio(s.id);
        location.href = `/admin/servicios.html?eliminado=${encodeURIComponent(s.nombre)}`;
      } catch (err) {
        mostrar($msg, 'error', err.message);
      }
    });
  } catch (e) {
    $ficha.innerHTML = `<p class="error" role="alert">${esc(e.message)}</p><p><a href="/admin/servicios.html">← Servicios registrados</a></p>`;
  }
}
cargar();
