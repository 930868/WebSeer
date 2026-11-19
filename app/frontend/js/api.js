const BASE = '/api';

/*Servicio: acepta tanto la respuesta completa como la actual de ServicioVO (5 columnas)*/
function servicioDesdeApi(r) {
  return {
    id: r.id_servicio ?? r.id,
    nombre: r.nombre_servicio ?? r.nombre ?? '',
    dominio: r.dominio_url ?? r.dominio ?? '',
    creado: r.fecha_alta ?? '',
    idEmpresa: r.id_empresa ?? null,
    reportes24h: Number(r.num_reportes ?? 0),
    totalReportes: Number(r.total_reportes ?? r.num_reportes ?? 0),
    estrellas: Number(r.valoracion_estrellas ?? 5),
    estado: r.estado ?? 'operativo',
    descripcion: r.estado_descripcion ?? '',
    reportesAyer: r.reportes_ayer ?? null, /*null = el backend no lo da*/
    ultimoReporte: r.ultimo_reporte /*null = sin reportes todavía*/
      ? { fecha: r.ultimo_reporte.fecha_hora, tipo: r.ultimo_reporte.tipo } : null,
    serie: r.serie_24h ?? Array(24).fill(0),
    tipos: (r.tipos ?? []).map((t) => ({ id: t.id_tipo, nombre: t.nombre, cantidad: Number(t.cantidad) })),
  };
}

/*Empresa*/
function empresaDesdeApi(r) {
  return {
    id: r.id_empresa, nombre: r.nombre, telefono: r.telefono ?? '', email: r.email_contacto ?? '',
    fechaRegistro: r.fecha_registro ?? '', representante: r.representante ?? '',
  };
}

/*Perfil y avisos de un servicio de empresa*/
function perfilDesdeApi(r) {
  return r ? {
    personaContacto: r.persona_contacto ?? '', emailAvisos: r.email_avisos ?? '', telefono: r.telefono ?? '',
    avisosCriticos: !!r.avisos_criticos, resumenSemanal: !!r.resumen_semanal,
  } : null;
}

/*Solicitud de asociación (incluye datos de la empresa y del representante ya unidos)*/
function solicitudDesdeApi(r) {
  return {
    id: r.id_solicitud, estado: r.estado, fecha: r.fecha_solicitud, fechaRevision: r.fecha_revision ?? null,
    dominio: r.dominio_url, servicio: r.nombre_servicio, mensaje: r.mensaje ?? '', idServicio: r.id_servicio ?? null,
    motivoRechazo: r.motivo_rechazo ?? '', motivoBaja: r.motivo_baja ?? '',
    empresa: r.empresa_nombre ?? '', email: r.empresa_email ?? '', telefono: r.empresa_telefono ?? '',
    representante: r.representante ?? '',
  };
}

/*Detalle de un servicio (lo usan el panel de la empresa, su perfil y la ficha de admin)*/
function detalleDesdeApi(r) {
  return {
    servicio: servicioDesdeApi(r.servicio),
    empresa: r.empresa ? empresaDesdeApi(r.empresa) : null,
    perfil: perfilDesdeApi(r.perfil),
    reportesAyerHora: r.reportes_ayer_hora ?? null,
    criticosHora: Number(r.reportes_criticos_hora ?? 0),
    umbral: Number(r.umbral_aviso ?? 10),
    avisosHoy: Number(r.avisos_hoy ?? 0),
    ultimoAviso: r.ultimo_aviso ? { fecha: r.ultimo_aviso.fecha_hora, email: r.ultimo_aviso.email } : null,
    ultimosReportes: (r.ultimos_reportes ?? []).map((x) => ({ fecha: x.fecha_hora, tipo: x.tipo, gravedad: x.gravedad, aviso: x.aviso ?? '' })),
  };
}

/*Resumen del panel de administración*/
function resumenDesdeApi(r) {
  return {
    visitas: r.visitas, visitasVar: r.visitas_variacion_pct ?? null,
    reportes: r.reportes, reportesVar: r.reportes_variacion_pct ?? null,
    pendientes: r.solicitudes_pendientes, empresas: r.empresas_asociadas, empresasNuevas: r.empresas_nuevas_mes ?? null,
    porDia: r.reportes_por_dia ?? [],
    top: (r.top_servicios ?? []).map(servicioDesdeApi),
    recientes: (r.solicitudes_recientes ?? []).map(solicitudDesdeApi),
  };
}

/*Usuario autenticado -> datos que guardamos en la sesión del navegador*/
function sesionDesdeApi(r) {
  return { id: r.id_usuario, nombre: r.nombre, rol: r.rol, tieneEmpresa: r.id_empresa != null };
}

/*Llamada HTTP a la API: envía la cookie de sesión y convierte los errores en Error con el texto del backend*/
async function http(ruta, opts = {}) {
  const r = await fetch(BASE + ruta, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    ...opts,
  });
  const cuerpo = await r.json().catch(() => ({}));
  if (r.status === 401) borrarSesion(); /*sesión caducada: limpiamos el estado local*/
  if (!r.ok) throw new Error(cuerpo.error || `Error ${r.status}`);
  return cuerpo;
}
const post = (ruta, datos) => http(ruta, { method: 'POST', body: JSON.stringify(datos) });
const put = (ruta, datos) => http(ruta, { method: 'PUT', body: JSON.stringify(datos) });
const enc = encodeURIComponent;

