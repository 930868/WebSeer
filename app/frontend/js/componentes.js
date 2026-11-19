/*componentes.js — Cabecera y pie compartidos por todas las pantallas*/
/*Uso: <ws-header rol="publico|admin|login"></ws-header> y <ws-footer></ws-footer>*/

/*Logo de la marca: imagen con fondo transparente (/img/logo.png)*/
const LOGO = '<img src="/img/logo.png" alt="" width="34" height="33">';

/*Texto de pantalla que sale junto a la marca (distinto del texto del menú)*/
/*Las pantallas con nombre dinámico lo completan luego con ponerPantalla()*/
const PANTALLA = {
  '/index.html': 'Estado de los servicios',
  '/servicio.html': 'Ficha de servicio',
  '/reportar.html': 'Reportar incidencia',
  '/login.html': 'Acceso de usuarios',
  '/registro.html': 'Crear cuenta',
  '/about.html': 'Contacta con nosotros',
  '/empresa.html': 'Área de empresa',
  '/empresa-servicio.html': 'Panel del servicio',
  '/empresa-perfil.html': 'Perfil del servicio',
  '/admin/index.html': 'Acceso restringido',
  '/admin/resumen.html': 'Administración',
  '/admin/solicitudes.html': 'Revisión de asociaciones',
  '/admin/servicios.html': 'Catálogo de servicios',
  '/admin/servicio.html': 'Ficha de servicio',
  '/admin/informes.html': 'Envío de informes',
};

/*Cambia el texto de pantalla de la cabecera (p. ej. "Empresa: Nubemail")*/
function ponerPantalla(texto) {
  const el = document.querySelector('ws-header .sub');
  if (el) el.textContent = '- ' + texto;
}

/*Menú del panel de administración (rutas absolutas: se sirve desde la raíz de Express)*/
const MENU_ADMIN = [
  ['/admin/resumen.html', 'Resumen'],
  ['/admin/solicitudes.html', 'Solicitudes'],
  ['/admin/servicios.html', 'Servicios'],
  ['/admin/informes.html', 'Informes'],
];

/*Páginas que "pertenecen" a otra entrada del menú (para marcar la pestaña activa)*/
const PADRE = {
  '/servicio.html': '/index.html',
  '/reportar.html': '/index.html',
  '/empresa-servicio.html': '/empresa.html', /*panel de un servicio de la empresa*/
  '/empresa-perfil.html': '/empresa.html', /*perfil y avisos de un servicio*/
  '/admin/servicio.html': '/admin/servicios.html', /*ficha de un servicio en administración*/
};

/*Devuelve la ruta actual normalizada ("/" cuenta como "/index.html")*/
function rutaActual() {
  const p = location.pathname;
  return p === '/' ? '/index.html' : p;
}

class WsHeader extends HTMLElement {
  /*Se ejecuta al insertar la cabecera en la página (y al volver a llamarla a mano)*/
  connectedCallback() {
    const rol = this.getAttribute('rol') || 'publico';
    const activa = PADRE[rutaActual()] || rutaActual();
    const ses = sesionActual();
    const esAdmin = rol === 'admin';

    /*Menú central según el tipo de cabecera y el estado de sesión*/
    let menu = [];
    if (esAdmin) {
      menu = MENU_ADMIN;
    } else if (rol === 'publico') {
      menu = [['/index.html', 'Inicio']];
      /*Con sesión de usuario común aparece el acceso al área de empresa*/
      if (ses && ses.rol === 'comun') menu.push(['/empresa.html', ses.tieneEmpresa ? 'Mi empresa' : 'Registrar empresa']);
      menu.push(['/about.html', 'About Us']); /*About Us y Contacto comparten página*/
      /*Un administrador que navega por la web pública tiene un atajo de vuelta a su panel*/
      if (ses && ses.rol === 'admin') menu.push(['/admin/resumen.html', 'Panel de administración']);
    }
    const enlaces = menu
      .map(([href, txt]) => `<a href="${href}"${href === activa ? ' aria-current="page"' : ''}>${txt}</a>`)
      .join('');

    /*Zona derecha: botones de sesión*/
    let zona = '';
    if (esAdmin) {
      zona = '<button type="button" class="btn-cab" id="salir">Cerrar sesión</button>';
    } else if (rol === 'publico') {
      zona = ses
        ? `<span class="usuario">Hola, <strong>${esc(ses.nombre)}</strong></span>
           <button type="button" class="btn-cab" id="salir">Cerrar sesión</button>`
        : `<a class="btn-cab" href="/login.html">Iniciar sesión</a>
           <a class="btn-cab" href="/registro.html">Registrarse</a>`;
    }

    /*Marca y texto de pantalla*/
    let ruta = rutaActual();
    if (ruta === '/admin/') ruta = '/admin/index.html';
    const sub = `<span class="sub">- ${esc(PANTALLA[ruta] || '')}</span>`;
    const marcaHref = esAdmin ? '/admin/resumen.html' : (rol === 'login' ? '/admin/' : '/index.html');

    /*Pintado de la cabecera*/
    this.innerHTML = `
      <a class="saltar" href="#contenido">Saltar al contenido</a>
      <header class="barra">
        <a class="marca" href="${marcaHref}">${LOGO}<span>WebSeer</span>${sub}</a>
        <nav aria-label="Navegación principal">${enlaces}</nav>
        <div class="zona-sesion">${zona}</div>
      </header>`;

    /*Botón "Cerrar sesión": cierra y vuelve a la pantalla de entrada*/
    const btn = this.querySelector('#salir');
    if (btn) {
      btn.addEventListener('click', async () => {
        await api.logout();
        location.href = esAdmin ? '/admin/' : '/index.html';
      });
    }
  }
}

/*Pie de página común a todas las pantallas*/
class WsFooter extends HTMLElement {
  connectedCallback() {
    this.innerHTML = `
      <footer class="pie">
        <span>WebSeer · El estado de la web según sus usuarios</span>
        <span><a href="mailto:contacto@webseer.com">contacto@webseer.com</a> · <a href="/about.html">About Us</a> · © 2026</span>
      </footer>`;
  }
}

/*Registro de los dos componentes como etiquetas HTML propias*/
customElements.define('ws-header', WsHeader);
customElements.define('ws-footer', WsFooter);
