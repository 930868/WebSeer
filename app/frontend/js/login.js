const form = document.getElementById('form-login');
const error = document.getElementById('error');

// A2: mismo formulario, pero con el error visible
if (new URLSearchParams(location.search).get('error') === '1') {
  error.hidden = false;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const usuario = form.usuario.value.trim();
  const clave = form.clave.value;

  // PROVISIONAL: la comprobación real debe hacerla el backend
  if (usuario === 'admin' && clave === 'admin1234') {
    sessionStorage.setItem('admin', '1');
    location.href = 'resumen.html';          // A3
  } else {
    location.href = 'login.html?error=1';    // A2
  }
});