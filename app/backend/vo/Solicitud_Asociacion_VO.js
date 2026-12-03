// Value Object de la tabla solicitud_asociacion.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class SolicitudAsociacionVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier SolicitudAsociacionVO
	constructor(row = {}) {
      const {id_solicitud = null, id_empresa = null, id_servicio = null, id_admin = null, estado = null, fecha_solicitud = null, fecha_revision = null, notificaciones = null} = row ?? {}
	  this.id_solicitud = id_solicitud;
	  this.id_empresa = id_empresa;
	  this.id_servicio = id_servicio;
	  this.id_admin = id_admin;
	  this.estado = estado;
	  this.fecha_solicitud = fecha_solicitud;
	  this.fecha_revision = fecha_revision;
	  this.notificaciones = notificaciones;
	}

	// Construye un Value Object a partir de una fila
	static fromRow(row) {
	  return row ? new SolicitudAsociacionVO(row) : null;
	}

	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_solicitud: this.id_solicitud, id_empresa: this.id_empresa, id_servicio: this.id_servicio, id_admin: this.id_admin, estado: this.estado, fecha_solicitud: this.fecha_solicitud, fecha_revision: this.fecha_revision, notificaciones: this.notificaciones};
	}
  }

  module.exports = SolicitudAsociacionVO;
