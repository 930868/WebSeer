/*login.js — Inicio de sesión de USUARIO (el de administrador está en admin-login.js)*/

const form = document.getElementById('form-login');
const error = document.getElementById('error');

/*si ya hay sesión de usuario, no hace falta volver a entrar*/
const yaDentro = sesionActual();
if (yaDentro && yaDentro.rol === 'comun') location.replace('/index.html');

/*envío del formulario*/
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  error.hidden = true;
  const usuario = form.usuario.value.trim();
  const clave = form.clave.value;

  /*Validación mínima en el navegador*/
  if (!usuario || !clave) {
    mostrar(error, 'error', 'Introduce usuario y contraseña.');
    return;
  }

  try {
    const ses = await api.login(usuario, clave);
    /*Las cuentas de administrador entran solo por /admin: aquí se tratan como inválidas*/
    if (ses.rol !== 'comun') {
      await api.logout();
      throw new Error('Usuario o contraseña incorrectos.');
    }
    location.href = '/index.html'; /*login correcto -> portada*/
  } catch (err) {
    mostrar(error, 'error', err.message);
    form.clave.value = '';
    form.clave.focus();
  }
});
