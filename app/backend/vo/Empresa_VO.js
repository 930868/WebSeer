// Value Object de la tabla empresa.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class EmpresaVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier EmpresaVO
	constructor(row = {}) {
      const {id_empresa, nombre, email, telefono = null, estado_solicitud, fecha_solicitud, fecha_resolucion = null, id_admin_revisor = null} = row ?? {}
	  this.id_empresa = id_empresa;
	  this.nombre = nombre;
	  this.email = email;
	  this.telefono = telefono;
	  this.estado_solicitud = estado_solicitud;
	  this.fecha_solicitud = fecha_solicitud;
	  this.fecha_resolucion = fecha_resolucion;
	  this.id_admin_revisor = id_admin_revisor;
	}
    
	// Construye un Value Object a partir de una fila 
	static fromRow(row) {
	  if (new EmpresaVO(row)) {
		return row;
	  } else {
		return null;
	  }
	}
    
	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_empresa: this.id_empresa, nombre: this.nombre, email: this.email, telefono: this.telefono, estado_solicitud: this.estado_solicitud, fecha_solicitud: this.fecha_solicitud, fecha_resolucion: this.fecha_resolucion, id_admin_revisor: this.id_admin_revisor};
	}
  }
    
  module.exports = EmpresaVO;
