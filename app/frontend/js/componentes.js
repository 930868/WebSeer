/*componentes.js — Cabecera y pie compartidos por todas las pantallas*/
/*Uso: <ws-header rol="publico|admin|login"></ws-header> y <ws-footer></ws-footer>*/

/*Tema de color según la zona de la web: usuario (rojo), empresa (azul) o administración (negro).*/
/*Se pone una clase en <html> y temas.css cambia los colores; el logo cambia con ella.*/
const TEMA = location.pathname.startsWith('/admin') ? 'admin'
  : location.pathname.startsWith('/empresa') ? 'empresa'
  : 'usuario';
if (TEMA !== 'usuario') document.documentElement.classList.add(`tema-${TEMA}`);

/*Logo de la marca: imagen con fondo transparente, con el gorro y el iris del color de la zona*/
const LOGOS = { usuario: '/img/logo.png', empresa: '/img/logo-azul.png', admin: '/img/logo-negro.png' };
const LOGO = `<img src="${LOGOS[TEMA]}" alt="" width="34" height="33">`;

/*Texto de pantalla que sale junto a la marca (distinto del texto del menú)*/
/*Las pantallas con nombre dinámico lo completan luego con ponerPantalla()*/
const PANTALLA = {
  '/': 'Estado de los servicios',
  '/servicio': 'Ficha de servicio',
  '/reportar': 'Reportar incidencia',
  '/login': 'Acceso de usuarios',
  '/registro': 'Crear cuenta',
  '/about': 'Contacta con nosotros',
  '/empresa': 'Área de empresa',
  '/empresa_servicio.html': 'Panel del servicio',
  '/empresa-servicio': 'Panel del servicio',
  '/admin/': 'Acceso restringido',
  '/admin/resumen': 'Administración',
  '/admin/solicitudes': 'Revisión de asociaciones',
  '/admin/servicios': 'Catálogo de servicios',
  '/admin/servicio': 'Ficha de servicio',
  '/admin/informes': 'Envío de informes',
};

/*Cambia el texto de pantalla de la cabecera (p. ej. "Empresa: Nubemail")*/
function ponerPantalla(texto) {
  const el = document.querySelector('ws-header .sub');
  if (el) el.textContent = '- ' + texto;
}

/*Menú del panel de administración (rutas absolutas: se sirve desde la raíz de Express)*/
const MENU_ADMIN = [
  ['/admin/resumen', 'Resumen'],
  ['/admin/solicitudes', 'Solicitudes'],
  ['/admin/servicios', 'Servicios'],
  ['/admin/informes', 'Informes'],
];

/*Páginas que "pertenecen" a otra entrada del menú (para marcar la pestaña activa)*/
const PADRE = {
  '/servicio': '/',
  '/reportar': '/',
  '/empresa_servicio.html': '/empresa', /*panel de un servicio de la empresa*/
  '/empresa-servicio': '/empresa',
  '/admin/servicio': '/admin/servicios', /*ficha de un servicio en administración*/
};

/*Devuelve la ruta actual normalizada ("/" cuenta como "/")*/
function rutaActual() {
  const p = location.pathname;
  return p === '/' ? '/' : p;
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
      menu = [['/', 'Inicio']];
      /*Con sesión de usuario común aparece el acceso al área de empresa*/
      if (ses && ses.rol === 'comun') menu.push(['/empresa', ses.tieneEmpresa ? 'Mi empresa' : 'Registrar empresa']);
      menu.push(['/about', 'About Us']); /*About Us y Contacto comparten página*/
      /*Un administrador que navega por la web pública tiene un atajo de vuelta a su panel*/
      if (ses && ses.rol === 'admin') menu.push(['/admin/resumen', 'Panel de administración']);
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
        : `<a class="btn-cab" href="/login">Iniciar sesión</a>
           <a class="btn-cab" href="/registro">Registrarse</a>`;
    }

    /*Marca y texto de pantalla*/
    let ruta = rutaActual();
    if (ruta === '/admin/') ruta = '/admin/';
    const sub = `<span class="sub">- ${esc(PANTALLA[ruta] || '')}</span>`;
    const marcaHref = esAdmin ? '/admin/resumen' : (rol === 'login' ? '/admin/' : '/');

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
        location.href = esAdmin ? '/admin/' : '/';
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
        <span><a href="mailto:contacto@webseer.com">contacto@webseer.com</a> · <a href="/about">About Us</a> · © 2026</span>
      </footer>`;
  }
}

/*Registro de los dos componentes como etiquetas HTML propias*/
customElements.define('ws-header', WsHeader);
customElements.define('ws-footer', WsFooter);
