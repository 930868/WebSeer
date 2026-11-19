// Value Object de la tabla tipo_reporte.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class Tipo_reporteVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier Tipo_reporteVO
	constructor(row = {}) {
      const {id_tipo = null, nombre = null, descripcion = null, gravedad = null} = row ?? {}
	  this.id_tipo = id_tipo;
	  this.nombre = nombre;
	  this.descripcion = descripcion;
	  this.gravedad = gravedad;
	}
    
	// Construye un Value Object a partir de una fila 
	static fromRow(row) {
	  return row ? new Tipo_reporteVO(row) : null;
	}
    
	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_tipo: this.id_tipo, nombre: this.nombre, descripcion: this.descripcion, gravedad: this.gravedad};
	}
  }
    
  module.exports = Tipo_reporteVO;
