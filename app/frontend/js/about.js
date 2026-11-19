/*about.js — About Us y Contacto*/
/*El formulario NO envía nada de verdad: valida y enseña la pantalla*/
/*"Mensaje enviado" como si el correo hubiese llegado.*/

const form = document.getElementById('form-contacto');
const error = document.getElementById('error');
const $vistaForm = document.getElementById('vista-form');
const $vistaOk = document.getElementById('vista-ok');

/*envío del formulario*/
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  error.hidden = true;
  const datos = {
    nombre: form.nombre.value.trim(),
    email: form.email.value.trim(),
    asunto: form.asunto.value,
    mensaje: form.mensaje.value.trim(),
  };

  /*Validaciones en el navegador*/
  if (!datos.nombre) { mostrar(error, 'error', 'Escribe tu nombre.'); form.nombre.focus(); return; }
  if (!EMAIL_RE.test(datos.email)) { mostrar(error, 'error', 'Introduce un correo electrónico válido.'); form.email.focus(); return; }
  if (datos.mensaje.length < 10) { mostrar(error, 'error', 'Escribe un mensaje de al menos 10 caracteres.'); form.mensaje.focus(); return; }
  if (!form.acepto.checked) { mostrar(error, 'error', 'Debes aceptar el uso de tus datos para poder responderte.'); form.acepto.focus(); return; }

  /*No se envía nada: se muestra la pantalla de "Mensaje enviado"*/
  $vistaForm.hidden = true;
  $vistaOk.hidden = false;
  document.getElementById('titulo-ok').focus();
});

/*"Enviar otro mensaje" vuelve al formulario vacío*/
document.getElementById('otro').addEventListener('click', () => {
  form.reset();
  $vistaOk.hidden = true;
  $vistaForm.hidden = false;
  form.nombre.focus();
});
