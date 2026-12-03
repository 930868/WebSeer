/*informes.js — Admin: envío de informes de actividad a las empresas asociadas*/
/*El informe resume, servicio a servicio, los reportes recibidos desde el último informe*/
/*(o desde el alta de la cuenta) y se envía por correo con EmailJS (ver correo.js).*/
/*REGLA: solo se puede enviar 1 informe al día por empresa (evita el spam).*/
/*Antes de enviar se pide confirmación en un pop-up.*/

const $empresas = document.getElementById('empresas');
const $historial = document.getElementById('historial');
const $msg = document.getElementById('msg');
let empresas = []; /*última lista cargada*/
/*carga empresas e historial a la vez y pinta las dos tablas*/
async function cargar() {
  try {
    const [emp, inf] = await Promise.all([api.listarEmpresas(), api.listarInformes()]);
    empresas = emp;

    /*Tabla de empresas: si ya se les envió hoy, el botón queda desactivado*/
    $empresas.innerHTML = emp.length ? emp.map((e) => `
      <tr>
        <td>${esc(e.nombre)}</td>
        <td>${esc(e.dominios.join(', ') || '—')}</td>
        <td>${esc(e.email)}</td>
        <td>${e.informeHoy
          ? `<button class="btn peq" type="button" disabled aria-label="Informe de ${esc(e.nombre)} ya enviado hoy">Enviado hoy</button>`
          : `<button class="btn peq" type="button" data-id="${esc(e.id)}" aria-label="Generar y enviar informe a ${esc(e.nombre)}">Generar y enviar</button>`}</td>
      </tr>`).join('') : '<tr><td colspan="4">Todavía no hay empresas asociadas.</td></tr>';

    /*Tabla del historial de envíos*/
    $historial.innerHTML = inf.length ? inf.map((i) => `
      <tr><td>${esc(fechaHora(i.fecha))}</td><td>${esc(i.empresa)}</td><td>${esc(i.email)}</td></tr>`).join('')
      : '<tr><td colspan="3">Aún no se ha enviado ningún informe.</td></tr>';
  } catch (e) {
    mostrar($msg, 'error', e.message);
  }
}

/*clic en "Generar y enviar" -> pop-up de confirmación -> envío*/
$empresas.addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-id]');
  if (!b) return;
  $msg.hidden = true;
  const emp = empresas.find((x) => String(x.id) === b.dataset.id);
  const r = await dialogo({
    titulo: `¿Enviar el informe a ${emp.nombre}?`,
    texto: `Se generará el informe de actividad de sus servicios y se enviará a ${emp.email}. Solo se puede enviar un informe al día a cada empresa.`,
    textoOk: 'Enviar informe',
  });
  if (!r) return; /*canceló*/
  b.disabled = true; /*evita dobles clics*/
  b.textContent = 'Enviando…';
  try {
    const { email } = await api.enviarInforme(emp.id);
    mostrar($msg, 'exito', `Informe enviado correctamente a «${emp.nombre}» (${email}).`);
    cargar();
  } catch (err) {
    mostrar($msg, 'error', err.message);
    cargar(); /*refresca por si ya se había enviado hoy*/
  }
});

cargar();
