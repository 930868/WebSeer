/*empresa.js — Área de empresa del usuario registrado*/
/*1 usuario = 1 empresa (es su representante) · 1 empresa = varios servicios*/
/*Vista A: el usuario aún no tiene empresa -> formulario de alta*/
/*Vista B: "Mi empresa" -> a la izquierda el formulario para asociar servicios,*/
/*a la derecha los datos de la empresa y debajo la lista de sus servicios*/
/*Vista C: confirmación "Solicitud enviada"*/
/*Las solicitudes las revisa un administrador.*/

const $vista = document.getElementById('vista');
const $msg = document.getElementById('msg');

/*Estados posibles de una solicitud: [icono, texto, clase de color]*/
const ESTADO_SOL = {
  pendiente: ['⏳', 'Pendiente de revisión', 'warn'],
  aprobada: ['✔', 'Aprobada', 'ok'],
  rechazada: ['✖', 'Rechazada', 'bad'],
  baja: ['○', 'Dada de baja', 'warn'],
};

/*vista A, alta de la empresa (beneficios a la izquierda, formulario a la derecha)*/
function vistaAlta() {
  $vista.innerHTML = `
    <h1>Registrar mi empresa</h1>
    <p class="ayuda">Al registrar tu empresa pasas a ser su representante y podrás solicitar que se asocien sus servicios a WebSeer.</p>
    <div class="about">
      <div>
        <div class="beneficio"><strong>Avisos por correo</strong><span>Recibe un correo automático cuando se acumulen reportes críticos sobre tu servicio.</span></div>
        <div class="beneficio"><strong>Panel de empresa</strong><span>Consulta los reportes, las métricas y la valoración de tus servicios en un solo sitio.</span></div>
        <div class="beneficio"><strong>Sin coste</strong><span>La asociación con WebSeer es gratuita y revisada por un administrador.</span></div>
        <div class="beneficio destacado"><strong>¿Prefieres hablar con nosotros?</strong><span>contacto@webseer.com · Zaragoza, España</span></div>
      </div>
      <section class="tarjeta">
        <h2>Datos de la empresa</h2>
        <form id="form-empresa" novalidate>
          <label for="nombre">Nombre de la empresa</label>
          <input id="nombre" name="nombre" type="text" maxlength="100" required>

          <label for="telefono">Teléfono de contacto</label>
          <input id="telefono" name="telefono" type="tel" autocomplete="tel" placeholder="+34 600 000 000" required>

          <label for="email">Correo de contacto de la empresa</label>
          <input id="email" name="email" type="email" autocomplete="email" required>

          <button class="btn block" type="submit">Registrar empresa</button>
        </form>
      </section>
    </div>`;
}

/*vista B, "Mi empresa"*/
/*Fila de la tabla "Mis servicios" (una por solicitud: pendiente, aprobada, rechazada o dada de baja)*/
function filaServicio(s) {
  const [icono, texto, clase] = ESTADO_SOL[s.estado] || ESTADO_SOL.pendiente;
  /*Los servicios aprobados dan acceso a su panel; en los rechazados / de baja se explica el motivo*/
  let accion = '—';
  if (s.estado === 'aprobada' && s.idServicio) {
    accion = `<a class="btn peq sec" href="/empresa-servicio.html?id=${encodeURIComponent(s.idServicio)}" aria-label="Ver panel de ${esc(s.servicio)}">Ver panel</a>`;
  }
  const motivo = s.estado === 'rechazada' && s.motivoRechazo ? `Motivo del rechazo: ${s.motivoRechazo}`
    : s.estado === 'baja' && s.motivoBaja ? `Motivo de la baja: ${s.motivoBaja}` : '';
  return `
    <tr>
      <td>${esc(s.servicio)}</td>
      <td>${esc(s.dominio)}</td>
      <td>${esc(fechaCorta(s.fecha))}</td>
      <td><span class="badge ${clase}"><span aria-hidden="true">${icono}</span> ${texto}</span></td>
      <td>${accion}</td>
    </tr>
    ${motivo ? `<tr><td colspan="5" class="ayuda">${esc(motivo)}</td></tr>` : ''}`;
}

function vistaPanel(empresa, solicitudes) {
  const activos = solicitudes.filter((s) => s.estado === 'aprobada').length;
  $vista.innerHTML = `
    <h1>${esc(empresa.nombre)}</h1>
    <p class="ayuda">Eres el representante de esta empresa. Puedes asociar tantos servicios como necesites.</p>

    <div class="about">
      <!--Izquierda: asociar un servicio-->
      <section class="tarjeta">
        <h2>Solicitud de asociación</h2>
        <form id="form-servicio" novalidate>
          <label for="nombre-servicio">Nombre del servicio</label>
          <input id="nombre-servicio" name="nombre" type="text" maxlength="100" required>

          <label for="dominio">Dominio del servicio</label>
          <input id="dominio" name="dominio" type="text" placeholder="ejemplo.com" required>

          <label for="mensaje">Mensaje (opcional)</label>
          <textarea id="mensaje" name="mensaje" rows="3" maxlength="500" placeholder="Cuéntanos qué necesitas..."></textarea>

          <label class="check-linea" style="margin-top:.8rem">
            <input type="checkbox" name="declaro">
            Declaro que los datos son correctos y que represento al servicio indicado.
          </label>

          <button class="btn block" type="submit">Enviar solicitud</button>
        </form>
        <p class="nota-pie">Un administrador revisará tu solicitud antes de activarla.</p>
      </section>

      <!--Derecha: datos de la empresa-->
      <section class="tarjeta">
        <h2>Datos de la empresa</h2>
        <dl class="dl-ficha">
          <dt>Empresa</dt><dd>${esc(empresa.nombre)}</dd>
          <dt>Representante</dt><dd>${esc(empresa.representante || sesionActual().nombre)}</dd>
          <dt>Fecha de registro</dt><dd>${esc(fechaCorta(empresa.fechaRegistro))}</dd>
          <dt>Teléfono</dt><dd>${esc(empresa.telefono)}</dd>
          <dt>Correo de contacto</dt><dd>${esc(empresa.email)}</dd>
          <dt>Servicios asociados</dt><dd>${activos}</dd>
        </dl>
      </section>
    </div>

    <!--Abajo: todos los servicios de la empresa y el estado de sus solicitudes-->
    <section class="separado">
      <div class="tabla-wrap">
        <table>
          <caption>Mis servicios</caption>
          <thead><tr><th scope="col">Servicio</th><th scope="col">Dominio</th><th scope="col">Solicitado</th><th scope="col">Estado</th><th scope="col">Acciones</th></tr></thead>
          <tbody>${solicitudes.length ? solicitudes.map(filaServicio).join('') : '<tr><td colspan="5">Todavía no has enviado ninguna solicitud.</td></tr>'}</tbody>
        </table>
      </div>
    </section>`;
}

/*vista C, confirmación de solicitud enviada*/
function vistaConfirmacion(nombreServicio) {
  $vista.innerHTML = `
    <section class="confirmacion" style="max-width:480px">
      <div class="icono-ok" aria-hidden="true">✔</div>
      <h1 tabindex="-1" id="titulo-ok">Solicitud enviada</h1>
      <p class="ayuda">Hemos recibido la solicitud de ${esc(nombreServicio)} y la revisaremos lo antes posible.</p>
      <div class="resumen" style="display:block">
        <strong>¿Qué ocurre ahora?</strong>
        <div class="paso-about" style="background:none;padding:.3rem 0;margin:.4rem 0 0"><span class="num" aria-hidden="true">1</span><span>Un administrador comprueba que los datos son correctos.</span></div>
        <div class="paso-about" style="background:none;padding:.3rem 0;margin:0"><span class="num" aria-hidden="true">2</span><span>Te avisamos por correo del resultado de la revisión.</span></div>
        <div class="paso-about" style="background:none;padding:.3rem 0;margin:0"><span class="num" aria-hidden="true">3</span><span>Si se aprueba, el servicio aparece en «Mis servicios» y podrás ver su panel.</span></div>
      </div>
      <div class="botones-form">
        <a class="btn blanco" href="/index.html">Ir al inicio</a>
        <button class="btn" type="button" id="volver-empresa">Volver a mi empresa</button>
      </div>
    </section>`;
  document.getElementById('titulo-ok').focus();
  document.getElementById('volver-empresa').addEventListener('click', () => { $msg.hidden = true; cargar(); });
}

/*carga los datos y decide qué vista enseñar*/
async function cargar() {
  try {
    const { empresa, solicitudes } = await api.miEmpresa();
    if (empresa) { ponerPantalla(`Empresa: ${empresa.nombre}`); vistaPanel(empresa, solicitudes); }
    else vistaAlta();
  } catch (e) {
    $vista.innerHTML = '';
    mostrar($msg, 'error', e.message);
  }
}

/*envío de formularios (un solo listener para los dos)*/
$vista.addEventListener('submit', async (e) => {
  e.preventDefault();
  $msg.hidden = true;
  const f = e.target;

  /*Alta de empresa*/
  if (f.id === 'form-empresa') {
    const datos = { nombre: f.nombre.value.trim(), telefono: f.telefono.value.trim(), email: f.email.value.trim() };
    if (!datos.nombre) { mostrar($msg, 'error', 'Escribe el nombre de la empresa.'); f.nombre.focus(); return; }
    if (!TELEFONO_RE.test(datos.telefono)) { mostrar($msg, 'error', 'Introduce un teléfono válido (9 a 15 cifras).'); f.telefono.focus(); return; }
    if (!EMAIL_RE.test(datos.email)) { mostrar($msg, 'error', 'Introduce un correo electrónico válido.'); f.email.focus(); return; }
    try {
      await api.registrarEmpresa(datos);
      document.querySelector('ws-header').connectedCallback(); /*repinta el menú: "Mi empresa"*/
      await cargar();
      mostrar($msg, 'exito', 'Empresa registrada. Ya puedes solicitar la asociación de tus servicios.');
    } catch (err) {
      mostrar($msg, 'error', err.message);
    }
  }

  /*Solicitud de un servicio*/
  if (f.id === 'form-servicio') {
    const datos = { nombre: f.nombre.value.trim(), dominio: limpiarDominio(f.dominio.value), mensaje: f.mensaje.value.trim() };
    if (!datos.nombre) { mostrar($msg, 'error', 'Escribe el nombre del servicio.'); f.nombre.focus(); return; }
    if (!dominioValido(datos.dominio)) { mostrar($msg, 'error', 'Introduce un dominio válido, por ejemplo: ejemplo.com'); f.dominio.focus(); return; }
    if (!f.declaro.checked) { mostrar($msg, 'error', 'Debes declarar que los datos son correctos y que representas al servicio.'); f.declaro.focus(); return; }
    try {
      await api.enviarSolicitud(datos);
      vistaConfirmacion(datos.nombre);
    } catch (err) {
      mostrar($msg, 'error', err.message);
    }
  }
});

cargar();
