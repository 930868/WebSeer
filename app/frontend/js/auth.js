/*auth.js — Sesión en el navegador y protección de páginas*/
/*Guarda quién ha iniciado sesión y redirige a la pantalla de acceso si una página lo requiere.*/
/*Las comprobaciones son del navegador: la API no exige sesión ni comprueba el rol.*/
/*Se carga sin defer para redirigir antes de pintar. Uso: data-requiere="comun" o "admin"*/

/*Clave bajo la que se guarda la sesión (solo dura mientras la pestaña esté abierta)*/
const CLAVE_SESION = 'webseer_sesion';

/*Devuelve la sesión guardada: { id, nombre, rol: 'comun' | 'admin', tieneEmpresa } o null*/
function sesionActual() {
  try { return JSON.parse(sessionStorage.getItem(CLAVE_SESION)); } catch (e) { return null; }
}

/*Guarda los datos de la sesión tras un login correcto (o al cambiar algo, ej. crear empresa)*/
function guardarSesion(datos) {
  try { sessionStorage.setItem(CLAVE_SESION, JSON.stringify(datos)); } catch (e) { /*sin storage*/ }
}

/*Borra la sesión del navegador (al cerrar sesión o si el backend responde 401)*/
function borrarSesion() {
  try { sessionStorage.removeItem(CLAVE_SESION); } catch (e) { /*sin storage*/ }
}

/*Guardia de página: se ejecuta nada más cargar este script*/
(function guardia() {
  const script = document.currentScript;
  const requerido = script && script.dataset.requiere;
  if (!requerido) return; /*página pública: no hace nada*/
  const ses = sesionActual();
  if (!ses || ses.rol !== requerido) {
    /*Sin sesión o con rol incorrecto -> a la pantalla de acceso que corresponda*/
    location.replace(requerido === 'admin' ? '/admin/' : '/login');
  }
})();
