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
    idRepresentante: r.id_representante ?? null,
    personaContacto: r.persona_contacto ?? '', emailAvisos: r.email_avisos ?? '',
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
    notificaciones: r.notificaciones !== false, /*avisos por correo de ese servicio*/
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
    ultimoAviso: r.ultimo_aviso ? { fecha: r.ultimo_aviso.fecha_hora, email: r.ultimo_aviso.email, numReportes: r.ultimo_aviso.num_reportes } : null,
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
  return {
    id: r.id_usuario,
    nombre: r.nombre,
    rol: /admin/i.test(r.rol ?? '') ? 'admin' : 'comun',
    tieneEmpresa: r.id_empresa != null,
  };
}

/*Llamada HTTP a la API: convierte los errores en Error con el texto del backend.
  Las respuestas 204 (DELETE) no tienen cuerpo, por eso se devuelve null.*/
async function http(ruta, opciones = {}) {
  const { headers, ...resto } = opciones;
  let respuesta;
  try {
    respuesta = await fetch(BASE + ruta, {
      ...resto,
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json',
        ...(resto.body != null ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
    });
  } catch (_) {
    throw new Error('No se ha podido conectar con WebSeer. Comprueba que el servidor esté encendido.');
  }

  const texto = await respuesta.text();
  let datos = null;
  if (texto) {
    try { datos = JSON.parse(texto); }
    catch (_) { if (respuesta.ok) throw new Error('El servidor no ha devuelto JSON válido.'); }
  }
  if (respuesta.status === 401 && typeof borrarSesion === 'function') borrarSesion();
  if (!respuesta.ok) {
    const error = new Error(datos?.error || `Error HTTP ${respuesta.status}`);
    error.status = respuesta.status;
    throw error;
  }
  return datos;
}

const enc = encodeURIComponent;

/*Operaciones genéricas sobre los recursos reales definidos en api.router.js*/
const RECURSOS = {
  administradores: 'id_admin',
  usuarios: 'id_usuario',
  usuarios_comunes: 'id_usuario',
  visitas_diarias: 'fecha',
  empresas: 'id_empresa',
  servicios: 'id_servicio',
  solicitudes_asociacion: 'id_solicitud',
  tipos_reporte: 'id_tipo',
  reportes: 'id_reporte',
  metricas: 'id_metrica',
};

function listar(recurso) { return http(`/${recurso}`); }
function obtener(recurso, id) { return http(`/${recurso}/${enc(id)}`); }
function crear(recurso, datos) { return http(`/${recurso}`, { method: 'POST', body: JSON.stringify(datos) }); }
function actualizar(recurso, id, datos) { return http(`/${recurso}/${enc(id)}`, { method: 'PUT', body: JSON.stringify(datos) }); }
function eliminar(recurso, id) { return http(`/${recurso}/${enc(id)}`, { method: 'DELETE' }); }

const hoyISO = () => fechaISO(new Date());
function fechaISO(fecha) {
  const dos = (n) => String(n).padStart(2, '0');
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
}
function diasAtras(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return fechaISO(d);
}
/*El backend guarda dominios con o sin protocolo; los comparamos de la misma forma*/
const normalizarDominio = (d) => String(d ?? '').trim().toLowerCase()
  .replace(/^https?:\/\//i, '').replace(/\/+$/, '');
/*pg-promise serializa las fechas DATE como ISO; el controlador solo acepta YYYY-MM-DD*/
const soloFecha = (v) => (v == null ? null : String(v).slice(0, 10));
const igual = (a, b) => Number(a) === Number(b);

/*Una única carga de las tablas que se usan para completar las vistas.
  Evita peticiones repetidas al construir listados, fichas y resúmenes.*/
async function cargarDatos() {
  const [servicios, reportes, tipos, metricas, solicitudes, empresas, usuarios, visitas, avisos] = await Promise.all([
    listar('servicios'), listar('reportes'), listar('tipos_reporte'), listar('metricas'),
    listar('solicitudes_asociacion'), listar('empresas'), listar('usuarios'), listar('visitas_diarias'),
    listar('avisos'),
  ]);
  return { servicios, reportes, tipos, metricas, solicitudes, empresas, usuarios, visitas, avisos };
}

/*Nombre de un tipo de reporte y gravedad asociada (tabla Tipos_Reporte)*/
function tipoPorId(tipos, id) { return tipos.find((t) => igual(t.id_tipo, id)) ?? null; }

/*Estado derivado de la gravedad de los reportes recibidos hoy.
  Solo usa datos reales de Reporte + Tipo_Reporte.*/
function estadoDesdeReportes(reportesHoy, tipos) {
  const gravedades = reportesHoy.map((r) => tipoPorId(tipos, r.id_tipo)?.gravedad);
  if (gravedades.includes('alta')) return 'no_operativo';
  if (gravedades.includes('media')) return 'rendimiento_bajo';
  return 'operativo';
}

/*Fila de servicio con los campos calculados a partir de las tablas reales.
  Se conservan los nombres del backend para que servicioDesdeApi/detalleDesdeApi
  puedan reutilizar los adaptadores que ya tenía api.js.*/
function datosServicio(r, ctx) {
  const reportes = ctx.reportes.filter((x) => igual(x.id_servicio, r.id_servicio));
  const hoy = hoyISO();
  const ayer = diasAtras(1);
  /*Fecha local (España) del reporte; la BD la devuelve en UTC*/
  const fechaDe = (x) => (x.fecha_hora ? fechaISO(new Date(x.fecha_hora)) : '');
  const reportesHoy = reportes.filter((x) => fechaDe(x) === hoy);
  const ultimasMetricas = ctx.metricas
    .filter((m) => igual(m.id_servicio, r.id_servicio))
    .sort((a, b) => String(a.fecha_calculo).localeCompare(String(b.fecha_calculo)));
  const aprobada = ctx.solicitudes.find((s) => igual(s.id_servicio, r.id_servicio) && s.estado === 'aprobada');
  const ultimoReporte = reportes.reduce((max, x) => (!max || fechaDe(x) > fechaDe(max) ? x : max), null);

  return {
    ...r,
    num_reportes: reportesHoy.length,
    total_reportes: reportes.length,
    /*La tabla Metrica guarda la valoración calculada para el servicio*/
    valoracion_estrellas: ultimasMetricas.length ? Number(ultimasMetricas[ultimasMetricas.length - 1].estrellas) : 5,
    estado: estadoDesdeReportes(reportesHoy, ctx.tipos),
    reportes_ayer: reportes.filter((x) => fechaDe(x) === ayer).length,
    ultimo_reporte: ultimoReporte
      ? { fecha_hora: ultimoReporte.fecha_hora, tipo: tipoPorId(ctx.tipos, ultimoReporte.id_tipo)?.nombre ?? '' }
      : null,
    /*Reportes de hoy agrupados por hora (posición 0 = de 00:00 a 00:59, ...)*/
    serie_24h: reportesHoy.reduce((serie, x) => {
      serie[new Date(x.fecha_hora).getHours()]++;
      return serie;
    }, Array(24).fill(0)),
    tipos: ctx.tipos.map((t) => ({
      id_tipo: t.id_tipo, nombre: t.nombre,
      cantidad: reportes.filter((x) => igual(x.id_tipo, t.id_tipo)).length,
    })),
    id_empresa: aprobada?.id_empresa ?? null,
  };
}

/*Solicitud con los datos de la empresa, el servicio y el representante (tablas reales).
  mensaje, motivo_rechazo y motivo_baja no existen como columnas en la BD.*/
function solicitudEnriquecida(s, ctx) {
  const empresa = ctx.empresas.find((e) => igual(e.id_empresa, s.id_empresa));
  const servicio = ctx.servicios.find((x) => igual(x.id_servicio, s.id_servicio));
  const representante = ctx.usuarios.find((u) => igual(u.id_usuario, empresa?.id_representante));
  return {
    ...s,
    empresa_nombre: empresa?.nombre ?? '',
    empresa_email: empresa?.email_contacto ?? '',
    empresa_telefono: empresa?.telefono ?? '',
    representante: representante?.nombre ?? '',
    dominio_url: servicio?.dominio_url ?? '',
    nombre_servicio: servicio?.nombre_servicio ?? '',
  };
}

/*Empresa con el nombre de su representante (tabla Usuario)*/
function empresaEnriquecida(e, ctx) {
  const representante = ctx.usuarios.find((u) => igual(u.id_usuario, e.id_representante));
  return { ...e, representante: representante?.nombre ?? '' };
}

/*Reportes en una hora a partir de los cuales se registra un aviso (igual que UMBRAL_AVISO en Aviso_DAO.js)*/
const UMBRAL_AVISO = 10;

/*Detalle compartido por el panel de empresa y la ficha de administración.
  El perfil (contacto y correo de avisos) es el de la empresa y las notificaciones
  son las de la solicitud aprobada. Los avisos los registra el backend al recibir
  reportes (tabla Aviso); el correo no se envía de verdad, queda registrado.*/
function detalleServicio(id, ctx) {
  const fila = ctx.servicios.find((s) => igual(s.id_servicio, id));
  if (!fila) throw new Error('No encontrado');
  const servicio = datosServicio(fila, ctx);
  const aprobada = ctx.solicitudes.find((s) => igual(s.id_servicio, id) && s.estado === 'aprobada');
  const empresa = aprobada ? ctx.empresas.find((e) => igual(e.id_empresa, aprobada.id_empresa)) : null;
  const perfil = empresa ? {
    persona_contacto: empresa.persona_contacto, email_avisos: empresa.email_avisos, telefono: empresa.telefono,
    avisos_criticos: aprobada.notificaciones !== false, resumen_semanal: false,
  } : null;

  /*Reportes de la última hora (los que cuentan para el aviso) y reportes de ayer hasta esta misma hora*/
  const HORA = 60 * 60 * 1000;
  const ahora = Date.now();
  const inicioAyer = new Date();
  inicioAyer.setHours(0, 0, 0, 0);
  inicioAyer.setDate(inicioAyer.getDate() - 1);
  const delServicio = ctx.reportes.filter((r) => igual(r.id_servicio, id));
  const ultimaHora = delServicio.filter((r) => ahora - new Date(r.fecha_hora).getTime() <= HORA).length;
  const ayerHastaAhora = delServicio.filter((r) => {
    const t = new Date(r.fecha_hora).getTime();
    return t >= inicioAyer.getTime() && t <= ahora - 24 * HORA;
  }).length;

  /*Avisos del servicio (el backend los devuelve del más reciente al más antiguo)*/
  const avisos = ctx.avisos.filter((a) => igual(a.id_servicio, id));
  const hoy = hoyISO();
  const avisosHoy = avisos.filter((a) => fechaISO(new Date(a.fecha_hora)) === hoy).length;
  const ultimo = avisos[0] ?? null;
  /*Reporte que provocó cada aviso -> texto de la columna "Estado del aviso"*/
  const avisoPorReporte = new Map(avisos.filter((a) => a.id_reporte != null).map((a) => [Number(a.id_reporte), a]));

  const ultimosReportes = delServicio
    .slice()
    .sort((a, b) => new Date(b.fecha_hora) - new Date(a.fecha_hora))
    .slice(0, 8)
    .map((r) => {
      const aviso = avisoPorReporte.get(Number(r.id_reporte));
      return {
        fecha_hora: r.fecha_hora,
        tipo: tipoPorId(ctx.tipos, r.id_tipo)?.nombre ?? '',
        gravedad: tipoPorId(ctx.tipos, r.id_tipo)?.gravedad ?? '',
        aviso: aviso ? `Aviso registrado (${aviso.num_reportes} reportes en 1 h)` : '—',
      };
    });

  return detalleDesdeApi({
    servicio,
    empresa: empresa ? empresaEnriquecida(empresa, ctx) : null,
    perfil,
    reportes_ayer_hora: ayerHastaAhora,
    reportes_criticos_hora: ultimaHora,
    umbral_aviso: UMBRAL_AVISO,
    avisos_hoy: avisosHoy,
    ultimo_aviso: ultimo ? { fecha_hora: ultimo.fecha_hora, email: ultimo.email, num_reportes: ultimo.num_reportes } : null,
    ultimos_reportes: ultimosReportes,
  });
}

/*Variación porcentual entre los últimos 30 días y los 30 anteriores.
  Fuente: Visita_Diaria (suma de visitas) o Reporte (número de filas).*/
function variacionMensual(filas, campoFecha, acumulador) {
  const reciente = new Set();
  const anterior = new Set();
  for (let i = 1; i <= 30; i++) reciente.add(diasAtras(i));
  for (let i = 31; i <= 60; i++) anterior.add(diasAtras(i));
  let actual = 0;
  let previo = 0;
  for (const fila of filas) {
    const dia = String(fila[campoFecha]).slice(0, 10);
    const valor = acumulador ? Number(fila[acumulador]) || 0 : 1;
    if (reciente.has(dia)) actual += valor;
    if (anterior.has(dia)) previo += valor;
  }
  if (!previo) return null;
  return Math.round(((actual - previo) / previo) * 100);
}

/*Reportes agrupados por día para el gráfico del resumen*/
function reportesPorDia(reportes) {
  const grupos = new Map();
  for (const r of reportes) {
    const fecha = String(r.fecha_hora).slice(0, 10);
    if (!fecha) continue;
    grupos.set(fecha, (grupos.get(fecha) ?? 0) + 1);
  }
  return [...grupos].sort(([a], [b]) => a.localeCompare(b)).map(([fecha, total]) => ({ fecha, total }));
}

/*Teléfono: la columna teléfono de Empresa admite 9 caracteres.
  Se normaliza el prefijo y los espacios que introduce el formulario.*/
function telefonoBD(telefono) {
  let digits = String(telefono ?? '').replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('34')) digits = digits.slice(2);
  return digits || null;
}

/*Servicio existente por dominio; si no existe se da de alta con los campos
  obligatorios del controlador (dominio_url, nombre_servicio, fecha_alta).*/
async function servicioPorDominio(dominio, nombre) {
  const servicios = await listar('servicios');
  const normalizado = normalizarDominio(dominio);
  const encontrado = servicios.find((s) => normalizarDominio(s.dominio_url) === normalizado);
  if (encontrado) return encontrado;
  return crear('servicios', {
    dominio_url: normalizado,
    nombre_servicio: nombre || normalizado,
    fecha_alta: hoyISO(),
  });
}

/*El backend no expone rutas /auth: la verificación se hace contra los datos
  reales de la tabla Usuario (GET /api/usuarios), manteniendo la sesión en
  sessionStorage que ya gestiona auth.js.*/
async function usuarioPorCredenciales(usuario, clave) {
  const usuarios = await listar('usuarios');
  return usuarios.find((u) =>
    (u.email === usuario || u.nombre === usuario) && u.contrasena === clave && u.activo !== false) ?? null;
}

async function sesionDesdeUsuario(u) {
  const empresas = await listar('empresas');
  const tieneEmpresa = empresas.some((e) => igual(e.id_representante, u.id_usuario));
  return sesionDesdeApi({ ...u, id_empresa: tieneEmpresa ? u.id_usuario : null });
}

/*Interfaz única de comunicación con el backend.
  Todos los recursos y rutas existen en api.router.js; no se usan rutas inventadas.*/
const api = Object.freeze({
  /*CRUD genérico de las diez entidades del backend*/
  crud: Object.freeze({ recursos: RECURSOS, listar, obtener, crear, actualizar, eliminar }),

  async registro({ usuario, email, clave }) {
    /*Alta de usuario común: fila de Usuario + fila de Usuario_Comun*/
    const creado = await crear('usuarios', {
      email, contrasena: clave, nombre: usuario, activo: true, rol: 'comun',
    });
    try {
      await crear('usuarios_comunes', { id_usuario: creado.id_usuario });
    } catch (err) {
      await eliminar('usuarios', creado.id_usuario); /*no dejamos un usuario a medias*/
      throw err;
    }
    return creado;
  },

  async login(usuario, clave) {
    const u = await usuarioPorCredenciales(usuario, clave);
    if (!u) throw new Error('Usuario o contraseña incorrectos.');
    const sesion = await sesionDesdeUsuario(u);
    guardarSesion(sesion);
    return sesion;
  },

  /*No hay endpoint de logout en el backend: se cierra la sesión local*/
  async logout() { borrarSesion(); },

  /*Comprueba que el usuario de la sesión sigue existiendo en la BD*/
  async sesion() {
    const actual = sesionActual();
    if (!actual) return null;
    let u;
    try { u = await obtener('usuarios', actual.id); }
    catch (err) {
      if (err.status === 404 || err.status === 400) { borrarSesion(); return null; }
      throw err;
    }
    if (u.activo === false) { borrarSesion(); return null; }
    const sesion = await sesionDesdeUsuario(u);
    guardarSesion(sesion);
    return sesion;
  },

  async listarServicios(busqueda = '', orden = 'incidencias') {
    const ctx = await cargarDatos();
    const lista = ctx.servicios.map((s) => servicioDesdeApi(datosServicio(s, ctx)));
    const texto = String(busqueda ?? '').trim().toLowerCase();
    const filtrados = texto
      ? lista.filter((s) => s.nombre.toLowerCase().includes(texto) || normalizarDominio(s.dominio).includes(texto))
      : lista;
    if (orden === 'nombre') return filtrados.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    if (orden === 'recientes') return filtrados.sort((a, b) =>
      String(b.creado).localeCompare(String(a.creado)) || Number(b.id) - Number(a.id));
    return filtrados.sort((a, b) => b.reportes24h - a.reportes24h || a.nombre.localeCompare(b.nombre, 'es'));
  },

  async obtenerServicio(id) {
    const ctx = await cargarDatos();
    const fila = ctx.servicios.find((s) => igual(s.id_servicio, id));
    if (!fila) throw new Error('No encontrado');
    return servicioDesdeApi(datosServicio(fila, ctx));
  },

  async listarTipos() {
    return (await listar('tipos_reporte')).map((t) => ({
      id: t.id_tipo, nombre: t.nombre, descripcion: t.descripcion ?? '', gravedad: t.gravedad,
    }));
  },

  async registrarVisita() {
    const fecha = hoyISO();
    const visitas = await listar('visitas_diarias');
    const actual = visitas.find((v) => String(v.fecha).slice(0, 10) === fecha);
    if (actual) return actualizar('visitas_diarias', fecha, { num_visitas: Number(actual.num_visitas) + 1 });
    return crear('visitas_diarias', { fecha, num_visitas: 1 });
  },

  async crearReporte({ dominio, idTipo }) {
    const ses = sesionActual();
    if (!ses) throw new Error('Inicia sesión para reportar una incidencia.');
    const servicio = await servicioPorDominio(dominio);
    const creado = await crear('reportes', {
      id_usuario: Number(ses.id),
      id_servicio: servicio.id_servicio,
      id_tipo: Number(idTipo),
      fecha_hora: hoyISO(),
    });
    return { id: creado.id_reporte, servicioId: servicio.id_servicio, fecha: creado.fecha_hora };
  },

  async miEmpresa() {
    const ctx = await cargarDatos();
    const ses = sesionActual();
    const empresa = ctx.empresas.find((e) => igual(e.id_representante, ses?.id));
    if (empresa && ses && !ses.tieneEmpresa) guardarSesion({ ...ses, tieneEmpresa: true });
    const solicitudes = empresa
      ? ctx.solicitudes.filter((s) => igual(s.id_empresa, empresa.id_empresa))
        .map((s) => solicitudDesdeApi(solicitudEnriquecida(s, ctx)))
      : [];
    return {
      empresa: empresa ? empresaDesdeApi(empresaEnriquecida(empresa, ctx)) : null,
      solicitudes,
    };
  },

  async registrarEmpresa({ nombre, telefono, email }) {
    const ses = sesionActual();
    if (!ses) throw new Error('Inicia sesión para registrar tu empresa.');
    const creado = await crear('empresas', {
      nombre, telefono: telefonoBD(telefono), email_contacto: email, id_representante: Number(ses.id),
    });
    guardarSesion({ ...ses, tieneEmpresa: true });
    return empresaDesdeApi(creado);
  },

  async enviarSolicitud({ nombre, dominio }) {
    const ctx = await cargarDatos();
    const ses = sesionActual();
    const empresa = ctx.empresas.find((e) => igual(e.id_representante, ses?.id));
    if (!empresa) throw new Error('Todavía no tienes ninguna empresa registrada.');
    const servicio = await servicioPorDominio(dominio, nombre);
    const creada = await crear('solicitudes_asociacion', {
      id_empresa: empresa.id_empresa,
      id_servicio: servicio.id_servicio,
      id_admin: null,
      estado: 'pendiente',
      fecha_solicitud: hoyISO(),
      fecha_revision: null,
    });
    return solicitudDesdeApi(creada);
  },

  /*Perfil de la empresa (pop-up "Perfil" de Mi empresa): datos de contacto y correo de avisos*/
  async guardarPerfilEmpresa(empresa, { nombre, email, personaContacto, emailAvisos, telefono }) {
    const guardada = await actualizar('empresas', empresa.id, {
      nombre,
      email_contacto: email,
      telefono: telefonoBD(telefono),
      id_representante: empresa.idRepresentante,
      persona_contacto: personaContacto || null,
      email_avisos: emailAvisos || null,
    });
    return empresaDesdeApi(guardada);
  },

  /*Activa o desactiva los avisos por correo de un servicio (columna notificaciones de su solicitud)*/
  async notificacionesServicio(idSolicitud, activadas) {
    const solicitud = await obtener('solicitudes_asociacion', idSolicitud);
    return actualizar('solicitudes_asociacion', idSolicitud, {
      id_empresa: solicitud.id_empresa,
      id_servicio: solicitud.id_servicio,
      id_admin: solicitud.id_admin,
      estado: solicitud.estado,
      fecha_solicitud: soloFecha(solicitud.fecha_solicitud),
      fecha_revision: soloFecha(solicitud.fecha_revision),
      notificaciones: activadas,
    });
  },

  async resumenAdmin() {
    const ctx = await cargarDatos();
    const visitas = ctx.visitas.reduce((total, v) => total + (Number(v.num_visitas) || 0), 0);
    const top = ctx.servicios.map((s) => datosServicio(s, ctx))
      .sort((a, b) => b.num_reportes - a.num_reportes)
      .slice(0, 4);
    const recientes = [...ctx.solicitudes].reverse().slice(0, 5).map((s) => solicitudEnriquecida(s, ctx));
    return resumenDesdeApi({
      visitas,
      visitas_variacion_pct: variacionMensual(ctx.visitas, 'fecha', 'num_visitas'),
      reportes: ctx.reportes.length,
      reportes_variacion_pct: variacionMensual(ctx.reportes, 'fecha_hora'),
      solicitudes_pendientes: ctx.solicitudes.filter((s) => s.estado === 'pendiente').length,
      empresas_asociadas: ctx.empresas.length,
      empresas_nuevas_mes: null, /*Empresa no guarda fecha de registro en la BD*/
      reportes_por_dia: reportesPorDia(ctx.reportes),
      top_servicios: top,
      solicitudes_recientes: recientes,
    });
  },

  async listarSolicitudes() {
    const ctx = await cargarDatos();
    return ctx.solicitudes.map((s) => solicitudDesdeApi(solicitudEnriquecida(s, ctx)));
  },

  async resolverSolicitud(id, estado, motivo = '') {
    const solicitud = await obtener('solicitudes_asociacion', id);
    return actualizar('solicitudes_asociacion', id, {
      id_empresa: solicitud.id_empresa,
      id_servicio: solicitud.id_servicio,
      id_admin: solicitud.id_admin,
      estado,
      fecha_solicitud: soloFecha(solicitud.fecha_solicitud),
      /*motivo no existe como columna: el rechazo queda registrado en el estado*/
      fecha_revision: estado === 'pendiente' ? null : hoyISO(),
    });
  },

  async crearServicio({ nombre, dominio }) {
    return crear('servicios', { dominio_url: normalizarDominio(dominio), nombre_servicio: nombre, fecha_alta: hoyISO() });
  },

  /*Las claves foráneas de Reporte, Solicitud y Metrica apuntan a Servicio:
    se borran primero sus filas para que el backend pueda eliminar el servicio.*/
  async eliminarServicio(id) {
    const [reportes, solicitudes, metricas] = await Promise.all([
      listar('reportes'), listar('solicitudes_asociacion'), listar('metricas'),
    ]);
    for (const r of reportes.filter((x) => igual(x.id_servicio, id))) await eliminar('reportes', r.id_reporte);
    for (const s of solicitudes.filter((x) => igual(x.id_servicio, id))) await eliminar('solicitudes_asociacion', s.id_solicitud);
    for (const m of metricas.filter((x) => igual(x.id_servicio, id))) await eliminar('metricas', m.id_metrica);
    return eliminar('servicios', id);
  },

  async detalleMiServicio(id) {
    return detalleServicio(id, await cargarDatos());
  },

  async detalleServicioAdmin(id) {
    return detalleServicio(id, await cargarDatos());
  },

  async listarEmpresas() {
    const ctx = await cargarDatos();
    return ctx.empresas.map((e) => {
      const dominios = ctx.solicitudes
        .filter((s) => igual(s.id_empresa, e.id_empresa) && s.estado === 'aprobada')
        .map((s) => normalizarDominio(ctx.servicios.find((x) => igual(x.id_servicio, s.id_servicio))?.dominio_url))
        .filter(Boolean);
      return {
        id: e.id_empresa, nombre: e.nombre, email: e.email_contacto,
        dominios, informeHoy: false, /*no hay tabla de informes en la BD*/
      };
    });
  },

  /*No existe la tabla Informe ni endpoint de envío en el backend.*/
  async listarInformes() { return []; },

  async enviarInforme() {
    throw new Error('El backend no dispone del envío de informes (tabla/endpoint no implementado).');
  },
});
