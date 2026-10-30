const id = new URLSearchParams(location.search).get('id');
const estado = document.getElementById('estado');
const detalle = document.getElementById('detalle');

(async () => {
  try {
    const res = await fetch(`/servicios/${encodeURIComponent(id)}`);
    if (res.status === 404) { estado.textContent = 'Servicio no encontrado.'; return; }
    if (!res.ok) throw new Error();
    const s = await res.json();
    estado.textContent = '';
    document.title = `${s.nombre_servicio} - WebSeer`;
    const h2 = document.createElement('h2');
    h2.textContent = s.nombre_servicio;
    const p = document.createElement('p');
    p.textContent = `Dominio: ${s.dominio_url} · Alta: ${new Date(s.fecha_alta).toLocaleDateString('es-ES')}`;
    detalle.append(h2, p);
  } catch {
    estado.textContent = 'Error al cargar el servicio.';
  }
})();