/*registro.js — Alta de un usuario común*/

const form = document.getElementById('form-registro');
const error = document.getElementById('error');

/*con sesión iniciada no tiene sentido registrarse*/
if (sesionActual()) location.replace('/index.html');

/*envío del formulario*/
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  error.hidden = true;
  const usuario = form.usuario.value.trim();
  const email = form.email.value.trim();
  const clave = form.clave.value;
  const clave2 = form.clave2.value;

  /*Validaciones en el navegador (el backend debe repetirlas)*/
  if (!USUARIO_RE.test(usuario)) {
    mostrar(error, 'error', 'El usuario debe tener entre 3 y 30 caracteres (letras, números, . - _).');
    form.usuario.focus();
    return;
  }
  if (!EMAIL_RE.test(email)) {
    mostrar(error, 'error', 'Introduce un correo electrónico válido.');
    form.email.focus();
    return;
  }
  if (clave.length < 8) {
    mostrar(error, 'error', 'La contraseña debe tener al menos 8 caracteres.');
    form.clave.focus();
    return;
  }
  if (clave !== clave2) {
    mostrar(error, 'error', 'Las contraseñas no coinciden.');
    form.clave2.value = '';
    form.clave2.focus();
    return;
  }

  try {
    /*El usuario repetido lo detecta el backend (restricción UNIQUE) y devuelve un error 409*/
    await api.registro({ usuario, email, clave });
    await api.login(usuario, clave); /*entra directamente con la cuenta nueva*/
    location.href = '/index.html';
  } catch (err) {
    mostrar(error, 'error', err.message);
  }
});
