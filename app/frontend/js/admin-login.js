/*admin-login.js — Inicio de sesión del ADMINISTRADOR (/admin)*/
/*Solo admite cuentas con rol 'admin'*/

const form = document.getElementById('form-login');
const error = document.getElementById('error');

/*si ya hay sesión de administrador, directo al panel*/
const yaDentro = sesionActual();
if (yaDentro && yaDentro.rol === 'admin') location.replace('/admin/resumen.html');

/*envío del formulario*/
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  error.hidden = true;
  const usuario = form.usuario.value.trim();
  const clave = form.clave.value;

  if (!usuario || !clave) {
    mostrar(error, 'error', 'Introduce usuario y contraseña.');
    return;
  }

  try {
    const ses = await api.login(usuario, clave);
    /*Una cuenta de usuario común no puede entrar al panel: se cierra y se rechaza*/
    if (ses.rol !== 'admin') {
      await api.logout();
      throw new Error('Usuario o contraseña incorrectos.');
    }
    location.href = '/admin/resumen.html';
  } catch (err) {
    mostrar(error, 'error', err.message);
    form.clave.value = '';
    form.clave.focus();
  }
});
