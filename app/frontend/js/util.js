/*util.js — Utilidades comunes a todas las páginas*/
/*(escape de HTML, estados, estrellas, validaciones y mensajes)*/

/*Escapa texto antes de meterlo en innerHTML (evita inyección de HTML / XSS)*/
function esc(t) {
  return String(t ?? '').replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/*Estados de un servicio. SIEMPRE icono + texto, no solo color (accesibilidad)*/
/*Las claves coinciden con el campo "estado" que devuelve la API.*/
const ESTADOS = {
  operativo: ['●', 'Operativo', 'ok'],
  rendimiento_bajo: ['▲', 'Rendimiento bajo', 'warn'],
  no_operativo: ['◆', 'No operativo', 'bad'],
};

/*Devuelve el HTML de la "pastilla" de estado*/
function badge(estado) {
  const [icono, texto, clase] = ESTADOS[estado] || ESTADOS.operativo;
  return `<span class="badge ${clase}"><span aria-hidden="true">${icono}</span> ${texto}</span>`;
}

/*Estrellas: n puede ser decimal (ej. 4.1). Se dibujan redondeadas y se añade "4.1 / 5"*/
/*Solo los iconos de estrellas (llenas doradas + vacías grises), sin el número*/
function estrellasSolo(n) {
  const valor = Math.min(5, Math.max(0, Number(n) || 0));
  const llenas = Math.round(valor);
  return `<span class="estrellas" role="img" aria-label="${valor.toFixed(1)} de 5 estrellas">` +
    `<span class="llena" aria-hidden="true">${'★'.repeat(llenas)}</span>` +
    `<span class="vacia" aria-hidden="true">${'★'.repeat(5 - llenas)}</span></span>`;
}

/*Estrellas + "4.1 / 5" en pequeño (tarjetas del listado)*/
function estrellas(n) {
  const valor = Math.min(5, Math.max(0, Number(n) || 0));
  return `${estrellasSolo(valor)}<span class="valor-estrellas">${valor.toFixed(1)} / 5</span>`;
}

/*Fechas*/
/*"Hace 3 min", "Hace 2 h", "Hace 4 d" a partir de una fecha ISO*/
function tiempoRelativo(iso) {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 1) return 'Hace un momento';
  if (min < 60) return `Hace ${min} min`;
  if (min < 1440) return `Hace ${Math.round(min / 60)} h`;
  return `Hace ${Math.round(min / 1440)} d`;
}

/*"01/10/2026 · 16:20" a partir de una fecha ISO*/
function fechaHora(iso) {
  const d = new Date(iso);
  const dos = (n) => String(n).padStart(2, '0');
  return `${dos(d.getDate())}/${dos(d.getMonth() + 1)}/${d.getFullYear()} · ${dos(d.getHours())}:${dos(d.getMinutes())}`;
}

/*Validaciones de formularios*/
const DOMINIO_RE = /^(?!-)([a-z0-9-]{1,63}\.)+[a-z]{2,}$/i; /*ej. ejemplo.com*/
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; /*formato básico de correo*/
const USUARIO_RE = /^[A-Za-z0-9_.-]{3,30}$/; /*nombre de usuario sin espacios*/
const TELEFONO_RE = /^\+?[0-9 ]{9,15}$/; /*teléfono de 9 a 15 cifras*/
function dominioValido(d) { return DOMINIO_RE.test(d); }

/*Quita "https://", rutas y mayúsculas: "https://Ejemplo.com/a" -> "ejemplo.com"*/
function limpiarDominio(d) {
  return d.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
}

/*Lee un parámetro de la URL (?id=3)*/
function param(nombre) { return new URLSearchParams(location.search).get(nombre); }

/*Muestra un mensaje en un <p> de aviso. tipo: 'error' | 'exito' | 'aviso'*/
function mostrar(el, tipo, texto) {
  el.className = tipo;
  el.textContent = texto;
  el.hidden = false;
}

/*Utilidades añadidas: fechas, gravedad, subnavegación de empresa y pop-ups*/

/*"2026-09-28" -> "28/09/2026"*/
function fechaCorta(iso) {
  const [a, m, d] = String(iso || '').slice(0, 10).split('-');
  return a ? `${d}/${m}/${a}` : '—';
}

/*Hora "16:20" a partir de una fecha ISO*/
function horaCorta(iso) {
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/*Gravedad de un tipo de reporte (campo "gravedad" de Tipo_Reporte)*/
const GRAVEDAD_CRITICA = 3; /*a partir de 3 se considera crítico*/
const etiquetaGravedad = (g) => (g >= GRAVEDAD_CRITICA ? 'Crítico' : 'Normal');

/*Barra de secciones de un servicio de empresa: "← Mi empresa | Mi panel"*/
/*(el perfil y las notificaciones se gestionan desde Mi empresa)*/
function subnavEmpresa(id) {
  return `
    <nav class="subnav" aria-label="Secciones del servicio">
      <a class="volver" href="/empresa">← Mi empresa</a>
      <a href="/empresa_servicio.html?id=${encodeURIComponent(id)}" aria-current="page">Mi panel</a>
    </nav>`;
}

/*Pop-up de confirmación (usa el elemento <dialog>, con foco y tecla Esc incluidos)*/
/*Devuelve una promesa: null si se cancela, o un objeto { nombreCampo: valor } si se confirma.*/
/*opciones:*/
/*titulo, texto            -> cabecera y frase explicativa*/
/*campos: [{ nombre, etiqueta, tipo:'textarea'|'text'|'email'|'tel', valor, ayuda, placeholder,*/
/*obligatorio, soloLectura, errorVacio, validar(valor) -> texto de error o '' }]*/
/*textoOk, peligro         -> texto del botón de confirmar y si va en rojo oscuro*/
/*errorBanner              -> mensaje rojo de arriba cuando falta un campo obligatorio*/
function dialogo({ titulo, texto = '', campos = [], textoOk = 'Confirmar', peligro = false, errorBanner = '' }) {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.className = 'modal';
    d.setAttribute('aria-labelledby', 'dlg-titulo');

    /*Un bloque etiqueta + campo + mensaje de error por cada campo pedido*/
    const filas = campos.map((c) => {
      const comunes = `id="dlg-${c.nombre}" name="${c.nombre}" placeholder="${esc(c.placeholder || '')}"${c.soloLectura ? ' readonly' : ''}`;
      const control = c.tipo === 'textarea'
        ? `<textarea ${comunes} rows="4">${esc(c.valor || '')}</textarea>`
        : `<input ${comunes} type="${c.tipo || 'text'}" value="${esc(c.valor || '')}" autocomplete="off">`;
      const ayuda = c.ayuda ? `<p class="campo-ayuda">${esc(c.ayuda)}</p>` : '';
      return `<label for="dlg-${c.nombre}">${esc(c.etiqueta)}</label>${control}${ayuda}<p class="error-campo" id="dlg-err-${c.nombre}" hidden></p>`;
    }).join('');

    d.innerHTML = `
      <form novalidate>
        <h2 id="dlg-titulo">${esc(titulo)}</h2>
        ${texto ? `<p class="ayuda">${esc(texto)}</p>` : ''}
        <p class="error" id="dlg-error" role="alert" hidden></p>
        ${filas}
        <div class="botones-form">
          <button type="button" class="btn blanco" data-cancelar>Cancelar</button>
          <button type="submit" class="btn${peligro ? ' peligro' : ''}">${esc(textoOk)}</button>
        </div>
      </form>`;
    document.body.appendChild(d);

    /*Cierra el pop-up y devuelve el resultado una sola vez*/
    let resuelto = false;
    const terminar = (valor) => { if (resuelto) return; resuelto = true; resolve(valor); d.close(); };
    /*Esc o cierre por otra vía = cancelar. Siempre se limpia el elemento del DOM*/
    d.addEventListener('close', () => { if (!resuelto) { resuelto = true; resolve(null); } d.remove(); });
    /*Clic fuera de la tarjeta (en el fondo oscuro) = cancelar*/
    d.addEventListener('click', (e) => { if (e.target === d) terminar(null); });
    d.querySelector('[data-cancelar]').addEventListener('click', () => terminar(null));

    /*Al confirmar: se validan los campos y, si todo está bien, se devuelven sus valores*/
    const form = d.querySelector('form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const banner = d.querySelector('#dlg-error');
      banner.hidden = true;
      const valores = {};
      let hayError = false;
      campos.forEach((c) => {
        const control = form.elements[c.nombre];
        const v = control.value.trim();
        valores[c.nombre] = v;
        let msg = '';
        if (c.obligatorio && !v) msg = c.errorVacio || 'Este campo es obligatorio.';
        else if (v && c.validar) msg = c.validar(v) || '';
        const err = d.querySelector(`#dlg-err-${c.nombre}`);
        err.hidden = !msg;
        err.textContent = msg ? `Error: ${msg}` : '';
        if (msg) control.setAttribute('aria-invalid', 'true'); else control.removeAttribute('aria-invalid');
        if (msg) hayError = true;
      });
      if (hayError) {
        if (errorBanner) { banner.textContent = `Error: ${errorBanner}`; banner.hidden = false; }
        return;
      }
      terminar(valores);
    });

    d.showModal();
    (form.querySelector('textarea:not([readonly]), input:not([readonly])') || d.querySelector('[data-cancelar]')).focus();
  });
}

/*Número con punto de millares como en el diseño: 12480 -> "12.480"*/
function miles(n) {
  return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}
