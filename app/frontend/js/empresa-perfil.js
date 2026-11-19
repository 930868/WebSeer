/*empresa-perfil.js — "Perfil y avisos" de UN servicio de la empresa*/
/*· datos de contacto del servicio*/
/*· preferencias de avisos (se guardan al cambiar cada interruptor)*/
/*· baja del servicio (con pop-up de confirmación y motivo)*/

const $vista = document.getElementById('vista');
const idServicio = param('id');
let detalle = null; /*último detalle cargado del servicio*/
/*Texto de "Activado / Desactivado" junto a cada interruptor*/
const estadoTxt = (activo) => (activo ? 'Activado' : 'Desactivado');

/*pinta la página de perfil*/
function pintar(mensajeExito = '') {
  const s = detalle.servicio;
  const p = detalle.perfil;
  $vista.innerHTML = `
    ${subnavEmpresa(s.id, 'perfil')}
    <h1>Perfil y avisos</h1>
    <p class="ayuda">Gestiona los datos de ${esc(s.nombre)} y cuándo quieres recibir correos.</p>

    <p id="msg" class="exito" role="alert" ${mensajeExito ? '' : 'hidden'}>${mensajeExito ? `Correcto: ${esc(mensajeExito)}` : ''}</p>

    <div class="about">
      <!--Izquierda: datos del servicio-->
      <section class="tarjeta">
        <h2>Datos del servicio</h2>
        <form id="form-perfil" novalidate>
          <label for="nombre">Nombre del servicio</label>
          <input id="nombre" name="nombre" type="text" maxlength="100" value="${esc(s.nombre)}" required>

          <label for="dominio">Dominio del servicio</label>
          <input id="dominio" type="text" value="${esc(s.dominio)}" readonly aria-describedby="ayuda-dominio">
          <p id="ayuda-dominio" class="campo-ayuda">Para cambiar el dominio, contacta con WebSeer.</p>

          <label for="persona">Persona de contacto</label>
          <input id="persona" name="persona" type="text" maxlength="100" value="${esc(p.personaContacto)}">

          <label for="emailAvisos">Correo electrónico de avisos</label>
          <input id="emailAvisos" name="emailAvisos" type="email" value="${esc(p.emailAvisos)}" required>

          <label for="telefono">Teléfono</label>
          <input id="telefono" name="telefono" type="tel" value="${esc(p.telefono)}" placeholder="+34 600 000 000">

          <button class="btn block" type="submit">Guardar cambios</button>
        </form>
      </section>

      <!--Derecha: preferencias de avisos y baja del servicio-->
      <div>
        <section class="tarjeta">
          <h2>Preferencias de avisos</h2>
          <label class="interruptor">
            <span class="izq">Avisarme por correo cuando haya reportes críticos</span>
            <input type="checkbox" id="avisosCriticos" role="switch"${p.avisosCriticos ? ' checked' : ''}>
            <span class="pista" aria-hidden="true"></span>
            <span class="estado" id="estado-avisosCriticos">${estadoTxt(p.avisosCriticos)}</span>
          </label>
          <label class="interruptor">
            <span class="izq">Enviarme un resumen semanal de reportes</span>
            <input type="checkbox" id="resumenSemanal" role="switch"${p.resumenSemanal ? ' checked' : ''}>
            <span class="pista" aria-hidden="true"></span>
            <span class="estado" id="estado-resumenSemanal">${estadoTxt(p.resumenSemanal)}</span>
          </label>
        </section>

        <section class="zona-baja">
          <h2>Baja del servicio</h2>
          <p>Si ya no quieres que ${esc(s.nombre)} esté asociado a tu empresa en WebSeer, puedes darlo de baja.</p>
          <button type="button" class="btn sec peligro-sec" id="baja">Dar de baja el servicio</button>
        </section>
      </div>
    </div>`;
}

/*Muestra el banner verde de "cambios guardados" (o el rojo de error) arriba de la página*/
function aviso(tipo, texto) {
  const m = document.getElementById('msg');
  mostrar(m, tipo, tipo === 'exito' ? `Correcto: ${texto}` : texto);
  m.scrollIntoView({ block: 'nearest' });
}

/*pantalla "Baja confirmada"*/
function pantallaBaja(nombre) {
  $vista.innerHTML = `
    <section class="confirmacion" style="max-width:460px">
      <div class="icono-ok" aria-hidden="true">✔</div>
      <h1 tabindex="-1" id="titulo-ok">Baja confirmada</h1>
      <p class="ayuda">${esc(nombre)} ya no está asociado a tu empresa y dejarás de recibir sus avisos. Si quieres volver a asociarlo, envía una nueva solicitud desde «Mi empresa».</p>
      <div class="botones-form">
        <a class="btn blanco" href="/index.html">Ir al inicio</a>
        <a class="btn" href="/empresa.html">Volver a mi empresa</a>
      </div>
    </section>`;
  document.getElementById('titulo-ok').focus();
}

/*carga el detalle y pinta*/
async function cargar() {
  try {
    detalle = await api.detalleMiServicio(idServicio);
    if (!detalle.perfil) throw new Error('Este servicio todavía no tiene perfil.');
    document.title = `Perfil y avisos de ${detalle.servicio.nombre} - WebSeer`;
    ponerPantalla(`Perfil de ${detalle.servicio.nombre}`);
    pintar();
  } catch (e) {
    $vista.innerHTML = `<p class="error" role="alert">${esc(e.message)}</p><p><a href="/empresa.html">← Volver a mi empresa</a></p>`;
  }
}

/*Datos actuales del formulario + interruptores, con el formato que espera api.guardarPerfil*/
function leerPerfil() {
  const f = document.getElementById('form-perfil');
  return {
    nombre: f.nombre.value.trim(), personaContacto: f.persona.value.trim(), emailAvisos: f.emailAvisos.value.trim(),
    telefono: f.telefono.value.trim(),
    avisosCriticos: document.getElementById('avisosCriticos').checked,
    resumenSemanal: document.getElementById('resumenSemanal').checked,
  };
}

/*guardar los datos del formulario*/
$vista.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (e.target.id !== 'form-perfil') return;
  const p = leerPerfil();
  if (!p.nombre) { aviso('error', 'Escribe el nombre del servicio.'); return; }
  if (!EMAIL_RE.test(p.emailAvisos)) { aviso('error', 'Introduce un correo electrónico de avisos válido.'); return; }
  if (p.telefono && !TELEFONO_RE.test(p.telefono)) { aviso('error', 'Introduce un teléfono válido (9 a 15 cifras).'); return; }
  try {
    await api.guardarPerfil(idServicio, p);
    detalle.servicio.nombre = p.nombre;
    detalle.perfil = { personaContacto: p.personaContacto, emailAvisos: p.emailAvisos, telefono: p.telefono, avisosCriticos: p.avisosCriticos, resumenSemanal: p.resumenSemanal };
    pintar('Los cambios se han guardado.');
  } catch (err) {
    aviso('error', err.message);
  }
});

/*interruptores (se guardan al momento) y botón de baja*/
$vista.addEventListener('change', async (e) => {
  if (e.target.id !== 'avisosCriticos' && e.target.id !== 'resumenSemanal') return;
  const p = { ...detalle.perfil, nombre: detalle.servicio.nombre, ...{ [e.target.id]: e.target.checked } };
  try {
    await api.guardarPerfil(idServicio, p);
    detalle.perfil[e.target.id] = e.target.checked;
    document.getElementById(`estado-${e.target.id}`).textContent = estadoTxt(e.target.checked);
    aviso('exito', 'Los cambios se han guardado.');
  } catch (err) {
    e.target.checked = !e.target.checked; /*se deshace el interruptor si falla*/
    aviso('error', err.message);
  }
});

$vista.addEventListener('click', async (e) => {
  if (e.target.id !== 'baja') return;
  const nombre = detalle.servicio.nombre;
  /*Pop-up de confirmación con el cuadro de "Motivos de baja"*/
  const r = await dialogo({
    titulo: `¿Seguro que quieres dar de baja «${nombre}»?`,
    texto: 'El servicio dejará de estar asociado a tu empresa y dejarás de recibir sus avisos.',
    campos: [{ nombre: 'motivo', etiqueta: 'Motivos de baja', tipo: 'textarea', placeholder: 'Cuéntanos por qué das de baja el servicio...' }],
    textoOk: 'Confirmar baja',
    peligro: true,
  });
  if (!r) return; /*canceló*/
  try {
    await api.bajaServicio(idServicio, r.motivo);
    pantallaBaja(nombre);
  } catch (err) {
    aviso('error', err.message);
  }
});

cargar();
