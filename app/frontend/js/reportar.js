/*reportar.js — Reportar una incidencia en 3 pasos (solo usuarios con sesión)*/
/*Desde el menú principal (/reportar.html):*/
/*paso 1 = escribir el dominio  ->  paso 2 = tipo  ->  paso 3 = confirmación*/
/*Desde la ficha de un servicio (/reportar.html?id=3):*/
/*el servicio ya se conoce, así que se empieza directamente en el paso 2*/

const $vista = document.getElementById('vista');
const idServicio = param('id'); /*viene de la ficha del servicio; si no, null*/
let servicio = null; /*{ id, nombre, dominio } del servicio que se reporta*/
let tipos = []; /*catálogo Tipo_Reporte: [{ id, nombre, descripcion }]*/
/*utilidades de pintado*/
/*Indicador de pasos: los anteriores salen con ✓, el actual resaltado*/
function indicadorPasos(actual) {
  const nombres = ['Servicio', 'Tipo de incidencia', 'Confirmar'];
  return `<ol class="pasos" aria-label="Pasos del reporte">${nombres.map((n, i) => {
    const num = i + 1;
    const clase = num < actual ? 'hecho' : num === actual ? 'actual' : '';
    return `<li class="${clase}"${num === actual ? ' aria-current="step"' : ''}>
      <span class="num" aria-hidden="true">${num < actual ? '✓' : num}</span>${n}</li>`;
  }).join('')}</ol>`;
}

/*Nombre del servicio para mostrar: "Viajeo (viajeo.es)" o solo el dominio si no tiene nombre*/
const etiquetaServicio = () => servicio.nombre && servicio.nombre !== servicio.dominio
  ? `${servicio.nombre} (${servicio.dominio})` : servicio.dominio;

/*Dónde lleva "Cancelar": a la ficha del servicio si veníamos de ella, o al inicio*/
const rutaCancelar = () => (idServicio ? `/servicio.html?id=${encodeURIComponent(idServicio)}` : '/index.html');

/*Pone el foco en el título del paso nuevo (para lectores de pantalla y teclado)*/
function enfocarTitulo() {
  const h = $vista.querySelector('h1');
  if (h) h.focus();
}

/*paso 1 — escribir el dominio (solo si se entra desde el menú)*/
function pasoDominio() {
  $vista.innerHTML = `
    ${indicadorPasos(1)}
    <section class="caja-reporte">
      <p id="msg" class="error" role="alert" hidden></p>
      <h1 tabindex="-1">Reportar incidencia</h1>
      <p class="servicio-elegido">Indica el dominio del servicio que quieres reportar.</p>
      <form id="form-dominio" novalidate>
        <label for="dominio">Dominio del servicio</label>
        <input id="dominio" name="dominio" type="text" placeholder="ejemplo.com" autocomplete="off" required>
        <div class="botones-form">
          <a class="btn blanco" href="/index.html">Cancelar</a>
          <button class="btn" type="submit">Continuar</button>
        </div>
      </form>
    </section>`;
  enfocarTitulo();
}

/*paso 2 — elegir el tipo de incidencia*/
function pasoTipo() {
  const opciones = tipos.map((t) => `
    <label class="opcion">
      <input type="radio" name="tipo" value="${esc(t.id)}">
      <span><strong>${esc(t.nombre)}</strong>${t.descripcion ? `<small>${esc(t.descripcion)}</small>` : ''}</span>
    </label>`).join('');

  $vista.innerHTML = `
    ${indicadorPasos(2)}
    <section class="caja-reporte">
      <p id="msg" class="error" role="alert" hidden></p>
      <h1 tabindex="-1">Reportar incidencia</h1>
      <p class="servicio-elegido">Servicio: ${esc(etiquetaServicio())}</p>
      <form id="form-tipo" novalidate>
        <fieldset class="opciones" aria-describedby="err-tipo">
          <legend>Selecciona qué está ocurriendo</legend>
          ${opciones}
        </fieldset>
        <p id="err-tipo" class="error-campo" hidden>Error: debes elegir una de las opciones.</p>
        <div class="botones-form">
          <a class="btn blanco" href="${rutaCancelar()}">Cancelar</a>
          <button class="btn" type="submit">Confirmar incidencia</button>
        </div>
      </form>
    </section>`;
  enfocarTitulo();
}

/*paso 3 — pantalla de confirmación*/
function pasoConfirmacion(resultado, tipo) {
  $vista.innerHTML = `
    <section class="confirmacion">
      <div class="icono-ok" aria-hidden="true">✔</div>
      <h1 tabindex="-1">Incidencia registrada</h1>
      <p class="ayuda">Gracias por avisar. Tu reporte ayuda a otros usuarios a saber si el servicio funciona.</p>
      <div class="resumen">
        <div><span>Servicio</span><strong>${esc(etiquetaServicio())}</strong></div>
        <div><span>Tipo de incidencia</span><strong>${esc(tipo.nombre)}</strong></div>
        <div><span>Fecha y hora</span><strong>${esc(fechaHora(resultado.fecha))}</strong></div>
      </div>
      <div class="botones-form">
        <a class="btn blanco" href="/index.html">Ir al inicio</a>
        <a class="btn" href="/servicio.html?id=${encodeURIComponent(resultado.servicioId)}">Volver a ${esc(servicio.nombre || servicio.dominio)}</a>
      </div>
    </section>`;
  enfocarTitulo();
}

/*eventos de los formularios (un solo listener para los dos pasos)*/
$vista.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  const msg = document.getElementById('msg');
  msg.hidden = true;

  /*Paso 1: validar el dominio y buscar si ya existe como servicio*/
  if (f.id === 'form-dominio') {
    const dominio = limpiarDominio(f.dominio.value);
    if (!dominioValido(dominio)) {
      mostrar(msg, 'error', 'Introduce un dominio válido, por ejemplo: ejemplo.com');
      f.dominio.focus();
      return;
    }
    try {
      /*Si el dominio ya es un servicio conocido usamos su nombre; si no, se creará al reportar*/
      const encontrados = await api.listarServicios(dominio);
      const conocido = encontrados.find((s) => s.dominio === dominio);
      servicio = conocido ? { id: conocido.id, nombre: conocido.nombre, dominio } : { id: null, nombre: dominio, dominio };
      pasoTipo();
    } catch (err) {
      mostrar(msg, 'error', err.message);
    }
  }

  /*Paso 2: comprobar que hay un tipo elegido y enviar el reporte*/
  if (f.id === 'form-tipo') {
    const elegido = f.querySelector('input[name="tipo"]:checked');
    const errTipo = document.getElementById('err-tipo');
    if (!elegido) { /*sin selección: aviso arriba y bajo las opciones*/
      mostrar(msg, 'error', 'Error: selecciona un tipo de incidencia antes de confirmar.');
      errTipo.hidden = false;
      return;
    }
    errTipo.hidden = true;
    f.querySelector('button[type="submit"]').disabled = true; /*evita enviarlo dos veces*/
    try {
      const resultado = await api.crearReporte({ dominio: servicio.dominio, idTipo: elegido.value });
      pasoConfirmacion(resultado, tipos.find((t) => String(t.id) === elegido.value));
    } catch (err) {
      mostrar(msg, 'error', err.message);
      f.querySelector('button[type="submit"]').disabled = false;
    }
  }
});

/*arranque*/
/*Siempre se carga el catálogo de tipos; después se decide el primer paso*/
async function iniciar() {
  try {
    tipos = await api.listarTipos();
    if (idServicio) {
      /*Entrada desde la ficha de un servicio: ese es el servicio a reportar*/
      const s = await api.obtenerServicio(idServicio);
      servicio = { id: s.id, nombre: s.nombre, dominio: s.dominio };
      ponerPantalla(`Reportar incidencia: ${s.nombre}`);
      pasoTipo();
    } else {
      pasoDominio();
    }
  } catch (e) {
    $vista.innerHTML = `<p class="error" role="alert">${esc(e.message)}</p><p><a href="/index.html">← Volver al inicio</a></p>`;
  }
}
iniciar();
