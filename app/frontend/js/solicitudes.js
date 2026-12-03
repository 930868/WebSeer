/*solicitudes.js — Admin: revisión de solicitudes de asociación*/
/*(tabla Solicitud_Asociacion: pendiente -> aprobada / rechazada)*/
/*Al rechazar se pide un motivo en un pop-up y se envía por correo a la empresa (EmailJS, ver correo.js).*/

const $tabla = document.getElementById('tabla');
const $msg = document.getElementById('msg');
let solicitudes = []; /*última lista cargada (para buscar el nombre de la empresa)*/
/*Estados de una solicitud: [icono, texto, clase de color]*/
const ESTADO_SOL = {
  pendiente: ['⏳', 'Pendiente', 'warn'],
  aprobada: ['✔', 'Aprobada', 'ok'],
  rechazada: ['✖', 'Rechazada', 'bad'],
  baja: ['○', 'Dada de baja', 'warn'],
};

/*HTML de una fila (más una segunda fila con el mensaje o el motivo, si lo hay)*/
function fila(s) {
  const [i, t, c] = ESTADO_SOL[s.estado] || ESTADO_SOL.pendiente;
  /*Solo las solicitudes pendientes tienen botones; las demás ya están resueltas*/
  const acciones = s.estado === 'pendiente'
    ? `<button class="btn peq" data-id="${esc(s.id)}" data-estado="aprobada" aria-label="Aprobar solicitud de ${esc(s.empresa)}">Aprobar</button>
       <button class="btn peq sec" data-id="${esc(s.id)}" data-estado="rechazada" aria-label="Rechazar solicitud de ${esc(s.empresa)}">Rechazar</button>`
    : '—';
  /*Texto extra bajo la fila: el mensaje de la empresa y, si se rechazó o se dio de baja, el motivo*/
  const extra = [
    s.mensaje ? `“${s.mensaje}”` : '',
    s.estado === 'rechazada' && s.motivoRechazo ? `Motivo del rechazo: ${s.motivoRechazo}` : '',
    s.estado === 'baja' && s.motivoBaja ? `Motivo de la baja: ${s.motivoBaja}` : '',
  ].filter(Boolean).join(' · ');
  return `
    <tr>
      <td>${esc(fechaCorta(s.fecha))}</td>
      <td>${esc(s.empresa)}<br><span class="ayuda">${esc(s.telefono)}</span></td>
      <td>${esc(s.servicio)}<br><span class="ayuda">${esc(s.dominio)}</span></td>
      <td>${esc(s.representante)}<br><a href="mailto:${esc(s.email)}">${esc(s.email)}</a></td>
      <td><span class="badge ${c}"><span aria-hidden="true">${i}</span> ${t}</span></td>
      <td>${acciones}</td>
    </tr>
    ${extra ? `<tr><td></td><td colspan="5" class="ayuda">${esc(extra)}</td></tr>` : ''}`;
}

/*carga las solicitudes y pinta la tabla*/
async function cargar() {
  try {
    solicitudes = await api.listarSolicitudes();
    $tabla.innerHTML = solicitudes.length ? solicitudes.map(fila).join('') : '<tr><td colspan="6">No hay solicitudes.</td></tr>';
  } catch (e) {
    mostrar($msg, 'error', e.message);
  }
}

/*clic en Aprobar / Rechazar (un solo listener para toda la tabla)*/
$tabla.addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-id]');
  if (!b) return;
  $msg.hidden = true;
  const sol = solicitudes.find((s) => String(s.id) === b.dataset.id);
  let motivo = '';

  /*Rechazar: pop-up con el motivo obligatorio*/
  if (b.dataset.estado === 'rechazada') {
    const r = await dialogo({
      titulo: `Rechazar solicitud de ${sol ? sol.empresa : 'la empresa'}`,
      texto: `Indica el motivo. Se enviará por correo a ${sol && sol.email ? sol.email : 'la empresa'}.`,
      campos: [{ nombre: 'motivo', etiqueta: 'Motivo del rechazo', tipo: 'textarea', placeholder: 'Escribe el motivo...', obligatorio: true, errorVacio: 'El motivo es obligatorio.' }],
      textoOk: 'Confirmar rechazo',
      peligro: true,
      errorBanner: 'No se ha podido rechazar: falta el motivo.',
    });
    if (!r) return; /*canceló*/
    motivo = r.motivo;
  }

  b.disabled = true; /*evita dobles clics*/
  try {
    const { correo } = await api.resolverSolicitud(b.dataset.id, b.dataset.estado, motivo);
    if (!correo) mostrar($msg, 'exito', `Solicitud ${b.dataset.estado}.`);
    else if (correo.enviado) mostrar($msg, 'exito', `Solicitud rechazada. Se ha enviado el motivo por correo a ${correo.email}.`);
    else mostrar($msg, 'aviso', `Solicitud rechazada, pero no se ha podido enviar el correo a la empresa: ${correo.error}`);
    cargar();
  } catch (err) {
    mostrar($msg, 'error', err.message);
    b.disabled = false;
  }
});

cargar();
