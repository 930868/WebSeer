'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

const BASE_URL = (process.env.WEBSEER_TEST_URL || 'http://localhost:80').replace(/\/$/, '');
const URL_CONFIG = new URL(BASE_URL);

// Por seguridad, no ejecutar pruebas que escriben datos en servidores remotos.
if (!['localhost', '127.0.0.1', '::1'].includes(URL_CONFIG.hostname)) {
  throw new Error('Las pruebas CRUD solo pueden ejecutarse contra localhost.');
}

const token = randomUUID().slice(0, 12);
const pendientes = []; // Recursos creados por esta ejecución, para limpiarlos al acabar.

function ruta(recurso, id) {
  return `/api/${recurso}${id === undefined ? '' : `/${encodeURIComponent(String(id))}`}`;
}

function idDe(registro, clave) {
  assert.ok(registro && registro[clave] != null, `La respuesta no contiene ${clave}`);
  // visita_diaria tiene fecha (DATE) como clave primaria; PostgreSQL la devuelve como ISO.
  return clave === 'fecha' ? String(registro[clave]).slice(0, 10) : registro[clave];
}

async function peticion(metodo, path, cuerpo, codigoEsperado) {
  let respuesta;
  try {
    respuesta = await fetch(`${BASE_URL}${path}`, {
      method: metodo,
      headers: cuerpo === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      signal: AbortSignal.timeout(12000),
    });
  } catch (error) {
    throw new Error(`${metodo} ${path}: no se puede conectar con ${BASE_URL}: ${error.message}`);
  }

  const contenido = await respuesta.text();
  let datos;
  try {
    datos = contenido ? JSON.parse(contenido) : null;
  } catch {
    datos = contenido;
  }
  assert.equal(
    respuesta.status,
    codigoEsperado,
    `${metodo} ${path}: esperado HTTP ${codigoEsperado}, recibido ${respuesta.status}. ` +
      `Respuesta: ${JSON.stringify(datos).slice(0, 500)}`,
  );
  return datos;
}

async function crearTemporal(recurso, clave, cuerpo) {
  const registro = await peticion('POST', ruta(recurso), cuerpo, 201);
  const id = idDe(registro, clave);
  pendientes.push({ recurso, id });
  return registro;
}

async function borrarTemporal(recurso, id) {
  await peticion('DELETE', ruta(recurso, id), undefined, 204);
  const posicion = pendientes.findIndex((p) => p.recurso === recurso && String(p.id) === String(id));
  if (posicion !== -1) pendientes.splice(posicion, 1);
}

function comprobarCampos(actual, esperado, descripcion) {
  for (const [campo, valor] of Object.entries(esperado)) {
    if (valor != null && (campo.startsWith('fecha') || campo === 'fecha')) {
      assert.equal(String(actual[campo]).slice(0, 10), valor, `${descripcion}: campo ${campo}`);
    } else {
      assert.deepEqual(actual[campo], valor, `${descripcion}: campo ${campo}`);
    }
  }
}

async function comprobarCRUD({ recurso, clave, nuevo, cambios }) {
  // CREATE: insertar y recibir 201 + la clave generada.
  const creado = await crearTemporal(recurso, clave, nuevo);
  const id = idDe(creado, clave);
  comprobarCampos(creado, nuevo, `${recurso} POST`);

  // READ: consultar por ID y comprobar que aparece en el listado.
  const encontrado = await peticion('GET', ruta(recurso, id), undefined, 200);
  assert.equal(String(idDe(encontrado, clave)), String(id));
  comprobarCampos(encontrado, nuevo, `${recurso} GET por ID`);
  const listado = await peticion('GET', ruta(recurso), undefined, 200);
  assert.ok(Array.isArray(listado), `${recurso} GET listado no devuelve un array`);
  assert.ok(listado.some((fila) => String(idDe(fila, clave)) === String(id)),
    `${recurso} GET listado no incluye el registro creado`);

  // UPDATE: actualizar, volver a consultar y verificar la persistencia.
  const actualizado = await peticion('PUT', ruta(recurso, id), cambios, 200);
  comprobarCampos(actualizado, cambios, `${recurso} PUT`);
  const trasCambio = await peticion('GET', ruta(recurso, id), undefined, 200);
  comprobarCampos(trasCambio, cambios, `${recurso} GET después de PUT`);

  // DELETE: eliminar, recibir 204 y comprobar que ya no está (404).
  await borrarTemporal(recurso, id);
  await peticion('GET', ruta(recurso, id), undefined, 404);
}

function usuario(etiqueta) {
  return {
    email: `${etiqueta}-${token}@example.test`,
    contrasena: 'hash_solo_para_pruebas',
    nombre: `Test ${etiqueta}`,
    activo: true,
    rol: 'usuario',
  };
}

function servicio(etiqueta) {
  return {
    dominio_url: `https://${etiqueta}-${token}.example.test`,
    nombre_servicio: `Servicio ${etiqueta}`,
    estado_descripcion: 'Operativo',
    num_reportes: 0,
    fecha_alta: '2026-11-01',
  };
}

test('WebSeer: CRUD automatizado de las 10 entidades', { timeout: 150000 }, async (t) => {
  try {
    await peticion('GET', ruta('usuarios'), undefined, 200);

    // Datos auxiliares independientes para satisfacer las claves foráneas.
    // No se usan filas preexistentes de la base de datos.
    const usuarioBase = await crearTemporal('usuarios', 'id_usuario', usuario('base'));
    const adminBase = await crearTemporal('usuarios', 'id_usuario', usuario('admin-base'));
    const comunBase = await crearTemporal('usuarios_comunes', 'id_usuario', {
      id_usuario: usuarioBase.id_usuario, telefono: '600000001',
    });
    const administradorBase = await crearTemporal('administradores', 'id_admin', {
      id_admin: adminBase.id_usuario, num_empresas_as: 0,
    });
    const servicioBase = await crearTemporal('servicios', 'id_servicio', servicio('base'));
    const empresaBase = await crearTemporal('empresas', 'id_empresa', {
      nombre: `Empresa base ${token}`, telefono: '600000002',
      email_contacto: `empresa-base-${token}@example.test`,
      id_representante: comunBase.id_usuario,
    });
    const tipoBase = await crearTemporal('tipos_reporte', 'id_tipo', {
      nombre: `Tipo base ${token}`, descripcion: 'Tipo auxiliar', gravedad: 'baja',
    });

    await t.test('1. usuarios: POST, GET, PUT, DELETE', async () => {
      const nuevo = usuario('crud');
      await comprobarCRUD({
        recurso: 'usuarios', clave: 'id_usuario', nuevo,
        cambios: { ...nuevo, nombre: 'Usuario modificado', activo: false },
      });
    });

    await t.test('2. administradores: POST, GET, PUT, DELETE', async () => {
      const u = await crearTemporal('usuarios', 'id_usuario', usuario('admin-crud'));
      await comprobarCRUD({
        recurso: 'administradores', clave: 'id_admin',
        nuevo: { id_admin: u.id_usuario, num_empresas_as: 0 },
        cambios: { num_empresas_as: 3 },
      });
    });

    await t.test('3. usuarios_comunes: POST, GET, PUT, DELETE', async () => {
      const u = await crearTemporal('usuarios', 'id_usuario', usuario('comun-crud'));
      await comprobarCRUD({
        recurso: 'usuarios_comunes', clave: 'id_usuario',
        nuevo: { id_usuario: u.id_usuario, telefono: '611111111' },
        cambios: { telefono: '622222222' },
      });
    });

    await t.test('4. visitas_diarias: POST, GET, PUT, DELETE', async () => {
      const dias = parseInt(token.slice(0, 8), 16) % 30000;
      const fecha = new Date(Date.UTC(2040, 0, 1) + dias * 86400000).toISOString().slice(0, 10);
      await comprobarCRUD({
        recurso: 'visitas_diarias', clave: 'fecha',
        nuevo: { fecha, num_visitas: 2 },
        cambios: { num_visitas: 8 },
      });
    });

    await t.test('5. empresas: POST, GET, PUT, DELETE', async () => {
      const nuevo = {
        nombre: `Empresa CRUD ${token}`, telefono: '633333333',
        email_contacto: `empresa-crud-${token}@example.test`,
        id_representante: comunBase.id_usuario,
      };
      await comprobarCRUD({
        recurso: 'empresas', clave: 'id_empresa', nuevo,
        cambios: { ...nuevo, nombre: `Empresa actualizada ${token}`, telefono: '644444444' },
      });
    });

    await t.test('6. servicios: POST, GET, PUT, DELETE', async () => {
      const nuevo = servicio('crud');
      await comprobarCRUD({
        recurso: 'servicios', clave: 'id_servicio', nuevo,
        cambios: { ...nuevo, nombre_servicio: 'Servicio actualizado', num_reportes: 4 },
      });
    });

    await t.test('7. solicitudes_asociacion: POST, GET, PUT, DELETE', async () => {
      const nuevo = {
        id_empresa: empresaBase.id_empresa, id_servicio: servicioBase.id_servicio,
        id_admin: administradorBase.id_admin, estado: 'pendiente',
        fecha_solicitud: '2026-11-01', fecha_revision: null,
      };
      await comprobarCRUD({
        recurso: 'solicitudes_asociacion', clave: 'id_solicitud', nuevo,
        cambios: { ...nuevo, estado: 'aprobada', fecha_revision: '2026-11-02' },
      });
    });

    await t.test('8. tipos_reporte: POST, GET, PUT, DELETE', async () => {
      const nuevo = { nombre: `Tipo CRUD ${token}`, descripcion: 'Prueba automática', gravedad: 'baja' };
      await comprobarCRUD({
        recurso: 'tipos_reporte', clave: 'id_tipo', nuevo,
        cambios: { ...nuevo, nombre: `Tipo modificado ${token}`, gravedad: 'alta' },
      });
    });

    await t.test('9. reportes: POST, GET, PUT, DELETE', async () => {
      const nuevo = {
        id_usuario: usuarioBase.id_usuario, id_servicio: servicioBase.id_servicio,
        id_tipo: tipoBase.id_tipo, fecha_hora: '2026-11-01',
      };
      await comprobarCRUD({
        recurso: 'reportes', clave: 'id_reporte', nuevo,
        cambios: { ...nuevo, fecha_hora: '2026-11-02' },
      });
    });

    await t.test('10. metricas: POST, GET, PUT, DELETE', async () => {
      const nuevo = {
        id_servicio: servicioBase.id_servicio, fecha_calculo: '2026-11-01',
        estrellas: 3, descripcion_estado: 'En revisión', num_reportes: 1,
      };
      await comprobarCRUD({
        recurso: 'metricas', clave: 'id_metrica', nuevo,
        cambios: { ...nuevo, estrellas: 5, descripcion_estado: 'Normal', num_reportes: 2 },
      });
    });
  } finally {
    // Limpieza inversa: primero hijos, luego padres. Nunca elimina filas ajenas.
    const errores = [];
    for (const { recurso, id } of [...pendientes].reverse()) {
      try {
        await borrarTemporal(recurso, id);
      } catch (error) {
        errores.push(`${recurso}/${id}: ${error.message}`);
      }
    }
    assert.equal(errores.length, 0, `No se pudieron limpiar datos de prueba:\n${errores.join('\n')}`);
  }
});
