/*index.js — Portada: buscador, orden y listado de servicios*/

/*Referencias a elementos de la página*/
const $q = document.getElementById('q');
const $form = document.getElementById('form-buscar');
const $lista = document.getElementById('lista');
const $contador = document.getElementById('contador');
const $mas = document.getElementById('mas');
const $chips = document.querySelectorAll('.chip');

/*Estado del listado*/
const PAGINA = 6; /*tarjetas que se muestran cada vez (2 filas de 3)*/
let servicios = []; /*resultado completo de la última búsqueda*/
let mostrados = PAGINA; /*cuántas tarjetas se ven ahora mismo*/
let orden = 'incidencias'; /*criterio de orden elegido*/
/*contenido que depende de si hay sesión*/
/*Sin sesión no se ofrece reportar incidencias; con sesión sí aparece el botón*/
function pintarZonaSesion() {
  const ses = sesionActual();
  document.getElementById('ayuda-reporte').textContent = ses
    ? '¿No encuentras el servicio? Usa «Reportar incidencia» e indica su dominio.'
    : '¿No encuentras el servicio? Inicia sesión para poder reportar una incidencia e indicar su dominio.';
  document.getElementById('zona-reportar').innerHTML = ses && ses.rol === 'comun'
    ? '<a class="btn" href="/reportar.html">Reportar incidencia</a>'
    : '';
}

/*HTML de una tarjeta de servicio*/
function tarjeta(s) {
  return `
    <article class="tarjeta-servicio">
      <div class="cabecera">
        <h2>${esc(s.nombre)}</h2>
        ${badge(s.estado)}
      </div>
      <p class="ayuda">${esc(s.dominio)}</p>
      <p>${esc(s.reportes24h)} reportes en las últimas 24 h</p>
      <p>${estrellas(s.estrellas)}</p>
      <a class="btn sec" href="/servicio.html?id=${encodeURIComponent(s.id)}" aria-label="Ver detalles de ${esc(s.nombre)}">Ver detalles</a>
    </article>`;
}

/*pinta las tarjetas visibles y el botón "Cargar más"*/
function pintar() {
  $contador.textContent = `${servicios.length} servicio(s) encontrados`;
  $lista.innerHTML = servicios.length
    ? servicios.slice(0, mostrados).map(tarjeta).join('')
    : '<p>No hay resultados para esa búsqueda.</p>';
  $mas.hidden = mostrados >= servicios.length; /*se oculta cuando ya se ven todas*/
}

/*pide los servicios a la API según búsqueda y orden*/
async function cargar() {
  try {
    servicios = await api.listarServicios($q.value.trim(), orden);
    mostrados = PAGINA;
    pintar();
  } catch (e) {
    $lista.innerHTML = `<p class="error" role="alert">${esc(e.message)}</p>`;
  }
}

/*eventos*/
/*Buscar al pulsar el botón / Enter*/
$form.addEventListener('submit', (e) => { e.preventDefault(); cargar(); });

/*Buscar mientras se escribe (con una pequeña espera para no saturar)*/
let t;
$q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(cargar, 250); });

/*Cambiar el orden con los chips (aria-pressed indica el activo)*/
$chips.forEach((chip) => chip.addEventListener('click', () => {
  orden = chip.dataset.orden;
  $chips.forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
  cargar();
}));

/*"Cargar más servicios": enseña otra tanda*/
$mas.addEventListener('click', () => { mostrados += PAGINA; pintar(); });

/*arranque*/
pintarZonaSesion();
cargar();
/*Cuenta una visita por sesión de navegador (tabla Visita_Diaria)*/
try {
  if (!sessionStorage.getItem('webseer_visita')) {
    sessionStorage.setItem('webseer_visita', '1');
    api.registrarVisita();
  }
} catch (e) { /*sin storage: no se cuenta*/ }
