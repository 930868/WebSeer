// Value Object de la tabla servicio.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class ServicioVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier ServicioVO
	constructor(row = {}) {
      const {id_servicio, dominio_url, nombre_servicio, fecha_alta, id_empresa = null} = row ?? {}
	  this.id_servicio = id_servicio;
	  this.dominio_url = dominio_url;
	  this.nombre_servicio = nombre_servicio;
	  this.fecha_alta = fecha_alta;
	  this.id_empresa = id_empresa;
	}
    
	// Construye un Value Object a partir de una fila 
	static fromRow(row) {
	  if (new ServicioVO(row)) {
		return row;
	  } else {
		return null;
	  }
	}
    
	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_servicio: this.id_servicio, dominio_url: this.dominio_url, nombre_servicio: this.nombre_servicio, fecha_alta: this.fecha_alta, id_empresa: this.id_empresa};
	}
  }
    
  module.exports = ServicioVO;
