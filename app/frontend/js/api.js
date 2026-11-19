/*api.js — Capa de acceso a datos del frontend.*/
/*Es el único fichero que habla con el backend: las páginas llaman a api.xxx()*/
/*CONTRATO DE LA API (JSON en snake_case, igual que las columnas del*/
/*modelo relacional de la práctica 3 y que ServicioVO)*/
/*Sesión por cookie (credentials: 'include'). Errores: { "error": "mensaje" } con el*/
/*código HTTP adecuado (400 datos mal, 401 sin sesión, 403 sin permiso, 404, 409 conflicto).*/
/*El texto de "error" es el que ve el usuario en pantalla.*/
/*PÚBLICO*/
/*GET   /api/servicios?q=&orden=incidencias|nombre|recientes   -> [Servicio]*/
/*GET   /api/servicios/:id        -> Servicio + { serie_24h:[24 enteros], tipos:[{id_tipo,nombre,cantidad}] }*/
/*GET   /api/tipos_reporte       -> [{ id_tipo, nombre, gravedad, descripcion }]*/
/*(descripcion = frase bajo cada opción al reportar; no está en el E/R: columna nueva o vacía)*/
/*POST  /api/visitas_diarias      suma 1 a Visita_Diaria de hoy*/
/*CUENTAS (tabla Usuario; rol = 'comun' (Usuario_Comun) | 'admin' (Administrador))*/
/*POST  /api/auth/registro  { usuario, email, clave }   409 si usuario/email ya existe*/
/*POST  /api/auth/login     { usuario, clave }          usuario = nombre o email*/
/*-> { id_usuario, nombre, rol, id_empresa|null }*/
/*POST  /api/auth/logout*/
/*USUARIO REGISTRADO (401 si no hay sesión)*/
/*POST  /api/reportes       { dominio, id_tipo }        -> { id_servicio, fecha_hora }*/
/*crea el Servicio si no existe. REGLA: un usuario solo puede reportar 1 vez al día*/
/*cada servicio -> si ya lo hizo hoy, 409 { error: "Ya has reportado este servicio hoy..." }*/
/*EMPRESA (1 usuario = 1 empresa; 1 empresa = N servicios)*/
/*GET   /api/mi-empresa     -> { empresa: Empresa|null, solicitudes:[Solicitud] }*/
/*POST  /api/empresas       { nombre, telefono, email_contacto }   el usuario pasa a ser representante*/
/*POST  /api/solicitudes_asociacion    { dominio_url, nombre_servicio, mensaje }   Solicitud_Asociacion 'pendiente'*/
/*409 si el dominio ya está asociado o ya hay una solicitud pendiente*/
/*GET   /api/mi-empresa/servicios/:id        -> Detalle   (403 si el servicio no es de su empresa)*/
/*PUT   /api/mi-empresa/servicios/:id/perfil { nombre_servicio, persona_contacto, email_avisos,*/
/*telefono, avisos_criticos, resumen_semanal }*/
/*DELETE /api/mi-empresa/servicios/:id       { motivo }   baja: desasocia el servicio de la empresa*/
/*ADMINISTRADOR (403 si rol != admin)*/
/*GET   /api/admin/resumen        -> { visitas, visitas_variacion_pct, reportes, reportes_variacion_pct,*/
/*solicitudes_pendientes, empresas_asociadas, empresas_nuevas_mes,*/
/*reportes_por_dia:[{fecha,total}] (14 días), top_servicios:[Servicio],*/
/*solicitudes_recientes:[Solicitud] }*/
/*GET   /api/admin/solicitudes    -> [Solicitud]*/
/*PATCH /api/admin/solicitudes/:id { estado:'aprobada'|'rechazada', motivo }   motivo obligatorio al rechazar;*/
/*guarda administrador revisor y fecha de revisión*/
/*POST  /api/admin/servicios      { nombre_servicio, dominio_url }*/
/*GET   /api/admin/servicios/:id  -> Detalle*/
/*DELETE /api/admin/servicios/:id*/
/*GET   /api/admin/empresas       -> [{ id_empresa, nombre, email_contacto, telefono, dominios:[], informe_hoy }]*/
/*GET   /api/admin/informes       -> [{ fecha_hora, empresa, email }]*/
/*POST  /api/admin/informes       { id_empresa }   REGLA: 1 informe al día por empresa (409 si ya se envió hoy)*/
/*FORMAS DE LOS OBJETOS*/
/*Servicio  = { id_servicio, dominio_url, nombre_servicio, fecha_alta, id_empresa,*/
/*num_reportes (últimas 24 h), total_reportes, valoracion_estrellas (0-5, decimal),*/
/*estado: 'operativo'|'rendimiento_bajo'|'no_operativo', estado_descripcion,*/
/*reportes_ayer?, ultimo_reporte?: { fecha_hora (ISO), tipo } | null }*/
/*Empresa   = { id_empresa, nombre, telefono, email_contacto, fecha_registro, representante }*/
/*(fecha_registro no está en el E/R de la práctica 3: columna nueva en Empresa;*/
/*representante = nombre del Usuario_Comun unido por "representa")*/
/*Solicitud = { id_solicitud, estado: 'pendiente'|'aprobada'|'rechazada'|'baja', fecha_solicitud,*/
/*fecha_revision, dominio_url, nombre_servicio, mensaje, id_servicio,*/
/*motivo_rechazo, motivo_baja, empresa_nombre, empresa_email, empresa_telefono, representante }*/
/*Perfil    = { persona_contacto, email_avisos, telefono, avisos_criticos, resumen_semanal }*/
/*(perfil y avisos van POR SERVICIO: columnas nuevas en Servicio o tabla aparte)*/
/*Detalle   = { servicio: Servicio + serie_24h + tipos, empresa: Empresa|null, perfil: Perfil|null,*/
/*reportes_ayer_hora, reportes_criticos_hora, umbral_aviso, avisos_hoy,*/
/*ultimo_aviso: { fecha_hora, email }|null,*/
/*ultimos_reportes:[{ fecha_hora, tipo, gravedad, aviso }] }*/
/*Los campos derivados (num_reportes, valoracion_estrellas, estado...) los calcula el*/
/*backend (atributos derivados del E/R). Si el backend aún no los devuelve, el frontend*/
/*usa valores por defecto y la web sigue funcionando.*/

const BASE = '/api';
/*· Conversores API -> formato interno del frontend*/
/*(aquí se traducen los nombres de columna a los que usan las páginas)*/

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

/*API pública del frontend (lo único que usan las páginas)*/
const api = {
  /*Servicios (público)*/
  async listarServicios(q = '', orden = 'incidencias') {
    return (await http(`/servicios?q=${enc(q)}&orden=${orden}`)).map(servicioDesdeApi);
  },
  async obtenerServicio(id) {
    return servicioDesdeApi(await http(`/servicios/${enc(id)}`));
  },
  async listarTipos() {
    return (await http('/tipos_reporte')).map((t) => ({ id: t.id_tipo, nombre: t.nombre, gravedad: t.gravedad, descripcion: t.descripcion ?? '' }));
  },
  /*Cuenta una visita en Visita_Diaria (si falla no importa)*/
  async registrarVisita() {
    try { await post('/visitas_diarias', {}); } catch (e) { /*no crítico*/ }
  },

  /*Cuentas*/
  async registro({ usuario, email, clave }) {
    return post('/auth/registro', { usuario, email, clave });
  },
  /*Sirve para usuarios y administradores. Guarda la sesión en el navegador*/
  async login(usuario, clave) {
    const ses = sesionDesdeApi(await post('/auth/login', { usuario, clave }));
    guardarSesion(ses);
    return ses;
  },
  async logout() {
    borrarSesion();
    try { await post('/auth/logout', {}); } catch (e) { /*ya cerrada*/ }
  },

  /*Usuario registrado: reportes (1 por día, usuario y servicio: el backend responde 409)*/
  async crearReporte({ dominio, idTipo }) {
    const r = await post('/reportes', { dominio, id_tipo: idTipo });
    return { servicioId: r.id_servicio, fecha: r.fecha_hora ?? new Date().toISOString() };
  },

  /*Empresa del usuario*/
  async miEmpresa() {
    const r = await http('/mi-empresa');
    return { empresa: r.empresa ? empresaDesdeApi(r.empresa) : null, solicitudes: (r.solicitudes ?? []).map(solicitudDesdeApi) };
  },
  /*El usuario registra su empresa y pasa a ser su representante*/
  async registrarEmpresa({ nombre, telefono, email }) {
    await post('/empresas', { nombre, telefono, email_contacto: email });
    guardarSesion({ ...sesionActual(), tieneEmpresa: true }); /*el menú pasa a mostrar "Mi empresa"*/
    return { ok: true };
  },
  async enviarSolicitud({ dominio, nombre, mensaje }) {
    return post('/solicitudes_asociacion', { dominio_url: dominio, nombre_servicio: nombre, mensaje });
  },
  async detalleMiServicio(id) {
    return detalleDesdeApi(await http(`/mi-empresa/servicios/${enc(id)}`));
  },
  async guardarPerfil(id, p) {
    return put(`/mi-empresa/servicios/${enc(id)}/perfil`, {
      nombre_servicio: p.nombre, persona_contacto: p.personaContacto, email_avisos: p.emailAvisos,
      telefono: p.telefono, avisos_criticos: p.avisosCriticos, resumen_semanal: p.resumenSemanal,
    });
  },
  /*Baja: el servicio deja de estar asociado a la empresa (sigue existiendo en WebSeer)*/
  async bajaServicio(id, motivo) {
    return http(`/mi-empresa/servicios/${enc(id)}`, { method: 'DELETE', body: JSON.stringify({ motivo }) });
  },

  /*Administrador*/
  async resumenAdmin() {
    return resumenDesdeApi(await http('/admin/resumen'));
  },
  async listarSolicitudes() {
    return (await http('/admin/solicitudes')).map(solicitudDesdeApi);
  },
  /*Al rechazar el motivo es obligatorio (se envía por correo a la empresa)*/
  async resolverSolicitud(id, estado, motivo = '') {
    return http(`/admin/solicitudes/${enc(id)}`, { method: 'PATCH', body: JSON.stringify({ estado, motivo }) });
  },
  async crearServicio({ nombre, dominio }) {
    return post('/admin/servicios', { nombre_servicio: nombre, dominio_url: dominio });
  },
  async detalleServicioAdmin(id) {
    return detalleDesdeApi(await http(`/admin/servicios/${enc(id)}`));
  },
  async eliminarServicio(id) {
    return http(`/admin/servicios/${enc(id)}`, { method: 'DELETE' });
  },
  /*Empresas con algún servicio aprobado y si ya se les envió informe hoy*/
  async listarEmpresas() {
    return (await http('/admin/empresas')).map((e) => ({ id: e.id_empresa, nombre: e.nombre, email: e.email_contacto, telefono: e.telefono, dominios: e.dominios ?? [], informeHoy: !!e.informe_hoy }));
  },
  async listarInformes() {
    return (await http('/admin/informes')).map((i) => ({ fecha: i.fecha_hora, empresa: i.empresa, email: i.email }));
  },
  /*Solo 1 informe al día por empresa (409 si ya se envió)*/
  async enviarInforme(empresaId) {
    return post('/admin/informes', { id_empresa: empresaId });
  },
};
