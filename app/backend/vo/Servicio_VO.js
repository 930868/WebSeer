// Value Object de la tabla servicio.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class ServicioVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier ServicioVO
	constructor(row = {}) {
      const {id_servicio = null, dominio_url = null, nombre_servicio = null, estado_descripcion = null, fecha_alta = null} = row ?? {}
	  this.id_servicio = id_servicio;
	  this.dominio_url = dominio_url;
	  this.nombre_servicio = nombre_servicio;
	  this.estado_descripcion = estado_descripcion;
	  this.fecha_alta = fecha_alta;
	}
    
	// Construye un Value Object a partir de una fila 
	static fromRow(row) {
	  return row ? new ServicioVO(row) : null;
	}
    
	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_servicio: this.id_servicio, dominio_url: this.dominio_url, nombre_servicio: this.nombre_servicio, estado_descripcion: this.estado_descripcion, fecha_alta: this.fecha_alta};
	}
  }
    
  module.exports = ServicioVO;
