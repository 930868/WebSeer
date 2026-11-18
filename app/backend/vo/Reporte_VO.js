// Value Object de la tabla reporte.
// Utilizado para transformar las filas de una tabla SQL a objetos en JavaScript y viceversa

class ReporteVO {

	// Constructor de la clase. Utiliza filas para instanciar cualquier ReporteVO
	constructor(row = {}) {
      const {id_reporte, user_id, id_servicio, id_tipo, fecha} = row ?? {}
	  this.id_reporte = id_reporte;
	  this.user_id = user_id;
	  this.id_servicio = id_servicio;
	  this.id_tipo = id_tipo;
	  this.fecha = fecha;
	}
    
	// Construye un Value Object a partir de una fila 
	static fromRow(row) {
	  if (new ReporteVO(row)) {
		return row;
	  } else {
		return null;
	  }
	}
    
	// Pasa el Value Object a JSON para serialización
	toJSON() {
	  return {id_reporte: this.id_reporte, user_id: this.user_id, id_servicio: this.id_servicio, id_tipo: this.id_tipo, fecha: this.fecha};
	}
  }
    
  module.exports = ReporteVO;
