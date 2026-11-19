const lista = document.getElementById('lista');
const estado = document.getElementById('estado');
const buscador = document.getElementById('buscador');
let servicios = [];

async function cargar() {
  try {
    const res = await fetch('/api/servicios');
    if (!res.ok) throw new Error();
    servicios = await res.json();
    estado.textContent = '';
    pintar(servicios);
  } catch {
    estado.textContent = 'No se pudieron cargar los servicios.';
  }
}

function pintar(items) {
  lista.replaceChildren();
  if (items.length === 0) {
    estado.textContent = 'No hay resultados.';
    return;
  }
  estado.textContent = `${items.length} servicio(s)`;
  for (const s of items) {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `servicio.html?id=${s.id_servicio}`;
    a.textContent = s.nombre_servicio;
    const p = document.createElement('p');
    p.textContent = s.dominio_url;
    li.append(a, p);
    lista.append(li);
  }
}

buscador.addEventListener('input', () => {
  const q = buscador.value.toLowerCase();
  pintar(servicios.filter(s => s.nombre_servicio.toLowerCase().includes(q)));
});

cargar();