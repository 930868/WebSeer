/*servicios.js — Admin: lista de servicios registrados*/
/*· filtros (todos / con incidencias / sin empresa) y buscador*/
/*· "Ver ficha" abre toda la información del servicio*/
/*· "Eliminar" pide confirmación en un pop-up*/
/*· "Añadir servicio" da de alta uno a mano (sin empresa asociada)*/

const $tabla = document.getElementById('tabla');
const $msg = document.getElementById('msg');
const $chips = document.querySelectorAll('.chip');
const $buscar = document.getElementById('buscar');

let servicios = []; /*todos los servicios cargados*/
let filtro = 'todos'; /*filtro activo*/
let texto = ''; /*texto del buscador*/
/*Texto de cada chip (el número se añade al pintar)*/
const NOMBRE_FILTRO = { todos: 'Todos', incidencias: 'Con incidencias', sinEmpresa: 'Sin empresa asociada' };

/*reglas de cada filtro*/
const CUMPLE = {
  todos: () => true,
  incidencias: (s) => s.reportes24h > 0, /*algún reporte en las últimas 24 h*/
  sinEmpresa: (s) => !s.idEmpresa, /*todavía sin empresa asociada*/
};

/*pinta chips con su contador y la tabla ya filtrada*/
function pintar() {
  $chips.forEach((c) => {
    const f = c.dataset.filtro;
    c.textContent = `${NOMBRE_FILTRO[f]} (${servicios.filter(CUMPLE[f]).length})`;
    c.setAttribute('aria-pressed', String(f === filtro));
  });

  const t = texto.toLowerCase();
  const lista = servicios.filter(CUMPLE[filtro])
    .filter((s) => !t || s.nombre.toLowerCase().includes(t) || s.dominio.toLowerCase().includes(t));

  $tabla.innerHTML = lista.length ? lista.map((s) => `
    <tr>
      <td>${esc(s.nombre)}</td>
      <td>${esc(s.dominio)}</td>
      <td>${esc(s.reportes24h)}</td>
      <td>${badge(s.estado)}</td>
      <td>
        <div class="celda-acciones">
          <a class="btn blanco peq" href="/admin/servicio.html?id=${encodeURIComponent(s.id)}" aria-label="Ver ficha de ${esc(s.nombre)}">Ver ficha</a>
          <button type="button" class="btn sec peq peligro-sec" data-eliminar="${esc(s.id)}" aria-label="Eliminar ${esc(s.nombre)}">Eliminar</button>
        </div>
      </td>
    </tr>`).join('') : '<tr><td colspan="5">No hay servicios que coincidan.</td></tr>';
}

/*carga los servicios (ordenados por nombre)*/
async function cargar() {
  try {
    servicios = await api.listarServicios('', 'nombre');
    pintar();
  } catch (e) {
    mostrar($msg, 'error', e.message);
  }
}

/*eventos*/
/*Cambiar de filtro*/
$chips.forEach((c) => c.addEventListener('click', () => { filtro = c.dataset.filtro; pintar(); }));
/*Buscar mientras se escribe*/
$buscar.addEventListener('input', () => { texto = $buscar.value.trim(); pintar(); });

/*Eliminar: pop-up de confirmación*/
$tabla.addEventListener('click', async (e) => {
  const b = e.target.closest('button[data-eliminar]');
  if (!b) return;
  $msg.hidden = true;
  const s = servicios.find((x) => String(x.id) === b.dataset.eliminar);
  const r = await dialogo({
    titulo: `¿Seguro que quieres eliminar «${s.nombre}»?`,
    texto: 'Se borrarán también sus reportes y sus solicitudes de asociación. Esta acción no se puede deshacer.',
    textoOk: 'Eliminar servicio',
    peligro: true,
  });
  if (!r) return; /*canceló*/
  try {
    await api.eliminarServicio(s.id);
    mostrar($msg, 'exito', `Servicio «${s.nombre}» eliminado.`);
    cargar();
  } catch (err) {
    mostrar($msg, 'error', err.message);
  }
});

/*Añadir servicio: pop-up con nombre y dominio*/
document.getElementById('nuevo').addEventListener('click', async () => {
  $msg.hidden = true;
  const r = await dialogo({
    titulo: 'Añadir servicio',
    texto: 'Se dará de alta sin empresa asociada.',
    campos: [
      { nombre: 'nombre', etiqueta: 'Nombre del servicio', tipo: 'text', obligatorio: true, errorVacio: 'El nombre es obligatorio.' },
      { nombre: 'dominio', etiqueta: 'Dominio', tipo: 'text', placeholder: 'ejemplo.com', obligatorio: true, errorVacio: 'El dominio es obligatorio.',
        validar: (v) => (dominioValido(limpiarDominio(v)) ? '' : 'Introduce un dominio válido, por ejemplo: ejemplo.com') },
    ],
    textoOk: 'Añadir servicio',
  });
  if (!r) return;
  try {
    await api.crearServicio({ nombre: r.nombre, dominio: limpiarDominio(r.dominio) });
    mostrar($msg, 'exito', `Servicio «${r.nombre}» añadido.`);
    cargar();
  } catch (err) {
    mostrar($msg, 'error', err.message);
  }
});

/*Si venimos de eliminar un servicio desde su ficha, se avisa aquí*/
const eliminado = param('eliminado');
if (eliminado) mostrar($msg, 'exito', `Servicio «${eliminado}» eliminado.`);

cargar();
